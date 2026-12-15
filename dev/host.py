"""Exercise the actual LNbits extension manager in a disposable FakeWallet server."""
import asyncio
import hashlib
import json
import os
from pathlib import Path
import secrets
import socket
import sys
import tempfile
from unittest.mock import patch
from zipfile import ZipFile

import httpx
import uvicorn

ROOT = Path(__file__).resolve().parents[1]
CORE = Path(os.environ["LNBITS_CORE_PATH"]).resolve()
CONFIG = json.loads((ROOT / "config.json").read_text())
EXT, VERSION = CONFIG["id"], CONFIG["version"]
ZIP = ROOT / "dist" / f"{EXT}-{VERSION}.zip"
REGISTRY = "https://raw.githubusercontent.com/lnbits/lnbits-extensions-wasm/main/extensions-dev.json"
PUBLISHED = os.getenv("TEST_PUBLISHED") == "1"
SOURCE = REGISTRY if PUBLISHED else "https://fixtures.invalid/extensions-dev.json"


def local_artifacts():
    """Only substitute external fixture bytes. The installer checks the digest."""
    from lnbits.core.models import extensions
    from wasmtime import Engine
    from wasmtime.component import Component

    with ZipFile(ZIP) as archive:
        engine = Engine()
        module = Component(engine, archive.read(f"{EXT}/" + CONFIG["wasm"]["module"]))
        exports = module.type.exports(engine)
        for export in CONFIG["wasm"]["exports"]:
            assert export["name"] in exports, export
    archive_url = f"https://fixtures.invalid/{ZIP.name}"
    details_url = "https://fixtures.invalid/config.json"
    release = dict(CONFIG, archive=archive_url, details_link=details_url,
                   hash=hashlib.sha256(ZIP.read_bytes()).hexdigest(),
                   repo=f"https://github.com/lnbits/{EXT}")

    async def fetch(url, error_msg):
        return {SOURCE: {"extensions": [release]}, details_url: CONFIG}[url]

    async def download(url, save_path):
        assert url == archive_url
        save_path.write_bytes(ZIP.read_bytes())

    extensions.extension_metadata_get = fetch
    extensions.download_url_async = download


async def run_tests(base):
    manager = "/api/v1/extension"
    endpoint = f"{manager}/{EXT}"
    async with httpx.AsyncClient(base_url=base, timeout=90, trust_env=False) as api:
        password = secrets.token_hex(18)
        login = await api.put("/api/v1/auth/first_install", json={
            "username": "extension_admin", "password": password,
            "password_repeat": password, "first_install_token": "",
        })
        token = login.raise_for_status().json()["access_token"]
        api.headers["Authorization"] = f"Bearer {token}"
        releases = (await api.get(endpoint + "/releases")).raise_for_status().json()
        matches = [r for r in releases if r["version"] == VERSION and r["source_repo"] == SOURCE]
        assert len(matches) == 1, releases
        release = matches[0]
        assert release["hash"] == hashlib.sha256(ZIP.read_bytes()).hexdigest()
        assert {p["id"] for p in release["permissions"]} == {p["id"] for p in CONFIG["permissions"]}
        response = await api.post(manager, json={
            "ext_id": EXT, "archive": release["archive"], "source_repo": SOURCE,
            "version": VERSION, "permissions": release["permissions"],
        })
        if response.is_error:
            raise RuntimeError(f"Install failed ({response.status_code}) {response.text[:400]}")
        for action in ("deactivate", "activate", "enable"):
            result = await api.put(f"{endpoint}/{action}")
            assert result.raise_for_status().json()["success"], action
        print("Verified installation, permissions and reactivation", EXT, flush=True)
        # A browser poll can reconcile the invoice even if its event was rejected.
        # Exercise the actual event twice and check the guest's responses directly.
        from lnbits.core.wasm_ext.wasm import events

        invoke = events.invoke_wasm_extension_export
        results = asyncio.Queue()

        async def replay(ext, export, payload, **context):
            result = await invoke(ext, export, payload, **context)
            if ext == EXT and export == "paid":
                duplicate = await invoke(ext, export, payload, **context)
                invalid = dict(payload, amount=payload["amount"] + 1)
                rejected = await invoke(ext, export, invalid, **context)
                await results.put((result, duplicate, rejected))
            return result

        with patch.object(events, "invoke_wasm_extension_export", replay):
            process = await asyncio.create_subprocess_exec(
                "node", "dev/test.mjs", cwd=ROOT, env=dict(
                    os.environ, LNBITS_CORE_PATH=str(CORE), BASE_URL=base, ADMIN_TOKEN=token
                )
            )
            if await process.wait():
                raise RuntimeError("Integration or Playwright test failed")
            first, duplicate, rejected = await asyncio.wait_for(results.get(), 15)
        assert first["status"] == duplicate["status"] == 200 and rejected["status"] == 400
        assert first["body"] == duplicate["body"] == {"success": True}
        print("Verified payment event, replay and mismatched amount rejection", flush=True)


async def test_server(data):
    with socket.socket() as sock:
        sock.bind(("127.0.0.1", 0))
        port = sock.getsockname()[1]
        base = f"http://127.0.0.1:{port}"
        os.environ.update(
            HOST="127.0.0.1", PORT=str(port), LNBITS_BASEURL=base,
            LNBITS_BACKEND_WALLET_CLASS="FakeWallet", LNBITS_ADMIN_UI="true",
            LNBITS_DATA_FOLDER=data, LNBITS_DATABASE_URL="", LNBITS_EXTENSIONS_PATH=data,
            LNBITS_WASM_EXTENSIONS_PATH=f"{data}/wasm_extensions",
            LNBITS_EXTENSIONS_MANIFESTS="[]", LNBITS_EXTENSIONS_DEFAULT_INSTALL="[]",
            LNBITS_WASM_EXTENSIONS_MANIFESTS=json.dumps([SOURCE]),
            AUTH_HTTPS_ONLY="false", DEBUG="false", LNBITS_ENABLE_LOG_TO_FILE="false",
        )
        os.chdir(CORE)
        sys.path.insert(0, str(CORE))
        from lnbits.app import create_app
        from lnbits.settings import settings

        assert Path(settings.lnbits_path).resolve() == CORE / "lnbits"
        assert settings.lnbits_backend_wallet_class == "FakeWallet"
        if not PUBLISHED:
            local_artifacts()
        server = uvicorn.Server(uvicorn.Config(create_app(), log_level="warning"))
        serving = asyncio.create_task(server.serve(sockets=[sock]))
        try:
            async with asyncio.timeout(90):
                while not server.started:
                    if serving.done():
                        raise RuntimeError("Core failed to start")
                    await asyncio.sleep(.05)
            # Fresh installation migrations disable registration. Allow a second test user.
            settings.lnbits_allow_new_accounts = True
            await run_tests(base)
        finally:
            server.should_exit = True
            await asyncio.wait_for(serving, 15)


if __name__ == "__main__":
    with tempfile.TemporaryDirectory() as data:
        asyncio.run(test_server(data))
