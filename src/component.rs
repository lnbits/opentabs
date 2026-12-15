use crate::domain::{self as d, Result, project, text};
use lnbits::extension::{host as h, utils_currencies};
use serde_json::{Value as V, json};
wit_bindgen::generate!({path:"wasm/opentabs.wit",world:"opentabs",generate_all});
struct OpenTabs;
export!(OpenTabs);

macro_rules! routes{
    ($($name:ident($v:ident)=>$code:literal,$expr:expr;)+)=>{
        impl Guest for OpenTabs{
            $(fn $name(input:String)->String{
                request(input,$code,|$v|$expr)
            })+
        }
    }
}

routes! {
    options(_v)=>200,Ok(json!({"wallets":wallets(),"currencies":utils_currencies::list_currencies().currencies}));
    tabs(v)=>200,tabs(v,false);
    list_tabs(v)=>200,tabs(v,true);
    create_tab(v)=>201,create(v);
    get_tab(v)=>200,Ok(d::summary(&load(v)?,false));
    edit_tab(v)=>200,mutate(v,|t,_|d::edit(t,v));
    change_status(v)=>200,mutate(v,|t,now|d::status(t,text(&v["status"])?,now));
    archive_tab(v)=>200,mutate(v,archive);
    delete_tab(v)=>200,delete(v);
    entries(v)=>200,history(v,"entries",false,false);
    list_entries(v)=>200,history(v,"entries",true,false);
    add_entry(v)=>201,add(v);
    settlements(v)=>200,history(v,"settlements",false,false);
    list_settlements(v)=>200,history(v,"settlements",true,false);
    settle(v)=>201,settle(v,false);
    get_settlement(v)=>200,settlement(v,false);
    cancel_settlement(v)=>200,settlement(v,true);
    public_tab(v)=>200,Ok(d::summary(&public(v)?,true));
    public_entries(v)=>200,history(v,"entries",false,true);
    public_settle(v)=>201,settle(v,true);
    payment_status(v)=>200,payment_status(v);
    paid(v)=>200,paid(v);
}

fn request(input: String, status: u16, f: impl FnOnce(&V) -> Result<V>) -> String {
    match serde_json::from_str::<V>(&input)
        .map_err(|_| "Invalid request.")
        .and_then(|v| f(&v))
    {
        Ok(body) => crate::response(status, body),
        Err(detail) => crate::response(
            if detail.ends_with("not found.") {
                404
            } else {
                400
            },
            json!({"detail":detail}),
        ),
    }
}

fn wallets() -> Vec<V> {
    h::list_user_wallets()
        .wallets
        .into_iter()
        .filter(|w| w.wallet_type == "lightning")
        .map(|w| json!({"label":w.name,"value":w.id}))
        .collect()
}

fn create(v: &V) -> Result<V> {
    let wallet = text(&v["wallet"])?;
    if !wallets().iter().any(|w| w["value"] == wallet) {
        return Err("Choose an owned Lightning wallet.");
    }
    let mut t = d::create(&id(), wallet, v, now())?;
    save(&mut t, None)?;
    Ok(d::summary(&t, false))
}

fn mutate(v: &V, f: impl FnOnce(&mut V, u64) -> Result<()>) -> Result<V> {
    let mut t = load(v)?;
    let before = t.to_string();
    f(&mut t, now())?;
    save(&mut t, Some(&before))?;
    Ok(d::summary(&t, false))
}

fn archive(t: &mut V, now: u64) -> Result<()> {
    if t["balance"].as_f64() != Some(0.0) {
        return Err("Only fully settled tabs can be archived.");
    }
    t["is_archived"] = json!(true);
    t["archived_at"] = json!(now);
    Ok(())
}

fn delete(v: &V) -> Result<V> {
    let t = load(v)?;
    if d::has_history(&t) || t["balance"].as_f64() != Some(0.) {
        return Err("Archive tabs with financial history.");
    }
    commit(&t, Some(&t.to_string()), |key| h::storage_delete(key).ok)?;
    Ok(json!({"success":true,"message":"Tab deleted"}))
}

fn add(v: &V) -> Result<V> {
    let mut t = load(v)?;
    let before = t.to_string();
    let ret = d::entry(&mut t, v, &id(), now())?;
    save(&mut t, Some(&before))?;
    Ok(ret)
}

fn settlement(v: &V, cancel: bool) -> Result<V> {
    let id = text(&v["settlementId"])?;
    let (tab_id, _) = id.split_once('.').ok_or("Settlement not found.")?;
    let mut tab = load(&json!({"tabId":tab_id}))?;
    if !cancel {
        return Ok(d::find(&mut tab, id)?.clone());
    }
    let before = tab.to_string();
    let s = d::find(&mut tab, id)?;
    if s["status"] == "completed" || s["method"] == "lightning" {
        return Err("Cannot cancel a completed or Lightning settlement.");
    }
    s["status"] = json!("cancelled");
    s["cancelled_at"] = json!(now());
    let result = s.clone();
    save(&mut tab, Some(&before))?;
    Ok(result)
}

fn settle(v: &V, is_public: bool) -> Result<V> {
    let mut t = if is_public { public(v)? } else { load(v)? };
    let source = text(&t["id"])?.to_owned();
    let next = format!("{}.{}", source, id());
    let mut s = d::settlement(&t, v, &next, is_public, now())?;
    if s["id"] == next {
        let before = t.to_string();
        let lightning = s["method"] == "lightning";
        if lightning {
            let currency = text(&t["currency"])?;
            let units = s["amount"].as_f64().ok_or("Invalid amount.")?;
            let invoice = h::create_invoice_public(&h::Invoice {
                source_id: source.clone(),
                amount: units,
                currency: if currency == "sats" {
                    "sat".into()
                } else {
                    currency.to_ascii_uppercase()
                },
                memo: format!("Tab settlement: {}", text(&t["name"])?),
                extra: vec![("settlement_id".into(), next.clone())],
            });
            let status = check(&source, &invoice.payment_hash);
            if status.failed
                || status.amount_msat == 0
                || currency == "sats" && status.amount_msat != units as u64 * 1000
            {
                return Err("Invalid invoice amount.");
            }
            s["amount_msat"] = json!(status.amount_msat);
            s["payment_hash"] = json!(invoice.payment_hash);
            s["payment_request"] = json!(invoice.payment_request);
            s["checking_id"] = json!(invoice.checking_id);
        }
        // Never expose an invoice before saving its binding and reserved amount.
        // A crash before this write leaves an undisclosed, unpayable-by-visitor invoice.
        d::record(&mut t, s)?;
        if !lightning {
            d::finish(&mut t, &next, now())?;
        }
        save(&mut t, Some(&before))?;
        s = d::find(&mut t, &next)?.clone();
    }
    if is_public {
        s = project(&s, "id amount method status payment_hash payment_request");
    }
    Ok(json!({"settlement":s,"payment_request":s["payment_request"]}))
}

fn paid(v: &V) -> Result<V> {
    let row = read(text(&v["extra"]["source_id"])?)?;
    let t = ledger(&row)?;
    d::verify_event(&t, v)?;
    reconcile(&row, t)?;
    Ok(json!({"success":true}))
}

fn payment_status(v: &V) -> Result<V> {
    let t = public(v)?;
    let hash = text(&v["paymentHash"])?;
    let s = rows(&t, "settlements")?
        .iter()
        .find(|s| s["payment_hash"] == hash)
        .ok_or("Payment not found.")?;
    Ok(json!({"status":s["status"]}))
}

fn check(id: &str, hash: &str) -> h::Status {
    h::invoice_status(&h::StatusRequest {
        payment_hash: hash.into(),
        source_id: id.into(),
    })
}

fn public(v: &V) -> Result<V> {
    let t = load(v)?;
    if t["is_archived"] == true {
        return Err("Tab not found.");
    }
    Ok(t)
}

fn load(v: &V) -> Result<V> {
    let row = read(text(&v["tabId"])?)?;
    reconcile(&row, ledger(&row)?)
}

fn read(id: &str) -> Result<V> {
    let data = h::storage_get(&key(id)).data_json.ok_or("Tab not found.")?;
    serde_json::from_str(&data).map_err(|_| "Invalid tab.")
}

fn ledger(row: &V) -> Result<V> {
    let t: V = serde_json::from_str(row["ledger"].as_str().ok_or("Missing ledger.")?)
        .map_err(|_| "Invalid ledger.")?;
    if t["id"] != row["id"] || t["wallet"] != row["wallet"] {
        return Err("Ledger binding mismatch.");
    }
    Ok(t)
}

fn reconcile(row: &V, mut t: V) -> Result<V> {
    let pending = rows(&t, "settlements")?
        .iter()
        .filter(|s| s["status"] == "pending")
        .cloned()
        .collect::<Vec<_>>();
    let mut changed = false;
    for s in pending {
        let hash = text(&s["payment_hash"])?;
        let state = check(text(&t["id"])?, hash);
        if state.pending || !d::matches_invoice(&s, hash, state.amount_msat) {
            continue;
        }
        let id = text(&s["id"])?;
        if state.paid && !state.failed {
            d::finish(&mut t, id, now())?;
        } else if state.failed && !state.paid {
            let failed = d::find(&mut t, id)?;
            failed["status"] = json!("failed");
            failed["updated_at"] = json!(now());
        } else {
            continue;
        }
        changed = true;
    }
    if changed {
        save(&mut t, row["ledger"].as_str())?;
    }
    Ok(t)
}

fn save(t: &mut V, before: Option<&str>) -> Result<()> {
    t["updated_at"] = json!(now());
    let row = json!({"id":t["id"],"wallet":t["wallet"],"ledger":t.to_string(),"updated_at":t["updated_at"]});
    let data_json = row.to_string();
    commit(t, before, |key| {
        h::storage_set(&h::Write {
            table: key.table.clone(),
            data_json,
            tx_id: key.tx_id.clone(),
        })
        .ok
    })
}

// Wallet calls have already completed. Hold the owner lock only while
// checking the original ledger and writing its replacement or deletion.
fn commit(t: &V, before: Option<&str>, write: impl FnOnce(&h::Key) -> bool) -> Result<()> {
    let mut request = key(text(&t["id"])?);
    let tx = h::storage_start_transaction();
    request.tx_id = Some(tx.tx_id.clone());
    let checked = h::storage_get(&request)
        .data_json
        .map(|s| serde_json::from_str::<V>(&s).map_err(|_| "Invalid tab."))
        .transpose()
        .and_then(|row| d::verify_snapshot(t, before, row.as_ref()));
    if let Err(error) = checked {
        h::storage_rollback_transaction(&tx);
        return Err(error);
    }
    if !write(&request) {
        h::storage_rollback_transaction(&tx);
        return Err("Could not update ledger.");
    }
    if !h::storage_commit_transaction(&tx).ok {
        return Err("Could not commit ledger.");
    }
    Ok(())
}

fn key(id: &str) -> h::Key {
    h::Key {
        table: "tabs".into(),
        id: id.into(),
        tx_id: None,
    }
}
fn id() -> String {
    h::random_id(&h::Prefix {
        prefix: "ot".into(),
    })
    .id
}
fn now() -> u64 {
    h::now().timestamp
}
fn rows<'a>(t: &'a V, name: &str) -> Result<&'a Vec<V>> {
    t[name].as_array().ok_or("Invalid ledger.")
}

fn tabs(v: &V, paged: bool) -> Result<V> {
    let mut result = vec![];
    let mut offset = 0;
    loop {
        let batch = h::storage_get_paginated(&h::PageRequest {
            table: "tabs".into(),
            filters_json: "{}".into(),
            search: String::new(),
            search_fields: vec![],
            sort_by: "id".into(),
            descending: false,
            limit: 100,
            offset,
        });
        let data: Vec<V> =
            serde_json::from_str(&batch.rows_json).map_err(|_| "Invalid stored records.")?;
        if data.is_empty() {
            break;
        }
        offset += data.len() as u32;
        for row in data {
            let t = reconcile(&row, ledger(&row)?)?;
            if paged || v["includeArchived"] == "true" || t["is_archived"] == false {
                result.push(d::summary(&t, false));
            }
        }
        if offset as u64 >= batch.total {
            break;
        }
    }
    if paged {
        page(result, v, "updated_at", true)
    } else {
        Ok(json!(result))
    }
}

fn history(v: &V, name: &str, paged: bool, is_public: bool) -> Result<V> {
    let mut t = if is_public { public(v)? } else { load(v)? };
    let mut data = t[name]
        .take()
        .as_array_mut()
        .map(std::mem::take)
        .ok_or("Invalid ledger.")?;
    if is_public {
        return Ok(json!(
            data.iter()
                .rev()
                .take(100)
                .map(|r| project(
                    r,
                    "id entry_type amount description unit_label quantity created_at"
                ))
                .collect::<Vec<_>>()
        ));
    }
    if v["includeMetadata"] == "false" {
        for row in &mut data {
            if let Some(fields) = row.as_object_mut() {
                fields.remove("metadata");
            }
        }
    }
    if paged {
        return page(data, v, "created_at", name == "settlements");
    }
    let n = number(v, "limit", 50)?;
    if !(1..=200).contains(&n) {
        return Err("Invalid page size.");
    }
    Ok(V::Array(data.into_iter().rev().take(n).collect()))
}

fn number(v: &V, key: &str, default: usize) -> Result<usize> {
    v.get(key)
        .map(|x| text(x)?.parse::<usize>().map_err(|_| "Invalid pagination."))
        .unwrap_or(Ok(default))
}

fn page(mut data: Vec<V>, v: &V, default: &str, has_updated: bool) -> Result<V> {
    crate::dates::filter(&mut data, v, has_updated)?;
    let key = v["sortby"].as_str().unwrap_or(default);
    let search = v["search"].as_str().unwrap_or_default().to_lowercase();
    data.retain(|row| {
        [
            ("wallet", "wallet"),
            ("status", "status"),
            ("currency", "currency"),
            ("method", "method"),
            ("source", "source"),
            ("entryType", "entry_type"),
        ]
        .iter()
        .all(|(param, field)| v[*param].is_null() || v[*param] == row[*field])
            && (v["isArchived"].is_null() || row["is_archived"] == (v["isArchived"] == "true"))
            && (search.is_empty()
                || row.as_object().is_some_and(|obj| {
                    obj.values().any(|x| {
                        x.as_str()
                            .is_some_and(|s| s.to_lowercase().contains(&search))
                    })
                }))
    });
    data.sort_by(|a, b| match (a[key].as_f64(), b[key].as_f64()) {
        (Some(x), Some(y)) => x.total_cmp(&y),
        _ => a[key].as_str().cmp(&b[key].as_str()),
    });
    if v["direction"] != "asc" {
        data.reverse();
    }
    let total = data.len();
    let rows = data
        .into_iter()
        .skip(number(v, "offset", 0)?)
        .take(number(v, "limit", 10)?.min(1000))
        .collect::<Vec<_>>();
    Ok(json!({"data":rows,"total":total}))
}
