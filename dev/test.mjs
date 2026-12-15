import {strict as assert} from 'node:assert'
import {randomBytes} from 'node:crypto'
import {createRequire} from 'node:module'
import {setTimeout as delay} from 'node:timers/promises'

const {BASE_URL: base, ADMIN_TOKEN: admin, LNBITS_CORE_PATH: core} = process.env
assert.ok(/^http:\/\/127\.0\.0\.1:\d+$/.test(base))
const {chromium} = createRequire(core + '/package.json')('playwright')
const api = '/api/v1/ext/opentabs'
async function call(path, token, method = 'GET', body, expected = 200, apiKey) {
  const url = new URL(path, base)
  assert.equal(url.origin, base)
  const headers = {'content-type': 'application/json'}
  if (token) headers.authorization = 'Bearer ' + token
  if (apiKey) headers['X-Api-Key'] = apiKey
  const r = await fetch(url, {headers, method, body: JSON.stringify(body)})
  assert.ok(
    [expected].flat().includes(r.status),
    method + ' ' + url.pathname + ' returned ' + r.status
  )
  return r.json()
}
const legacy = Boolean(process.env.PYTHON_BASELINE)
const path = legacy ? '/tabs/api/v1' : api
const password = randomBytes(20).toString('hex')
const {access_token: buyer} = await call(
  '/api/v1/auth/register',
  null,
  'POST',
  {username: 'second_owner', password, password_repeat: password}
)
const payer = await call(
  '/api/v1/wallet',
  buyer,
  'POST',
  {name: 'Payer'},
  [200, 201]
)
const empty = await call(
  '/api/v1/wallet',
  buyer,
  'POST',
  {name: 'Empty'},
  [200, 201]
)
await call('/users/api/v1/balance', admin, 'PUT', {id: payer.id, amount: 5000})
const receiver = await call(
  '/api/v1/wallet',
  admin,
  'POST',
  {name: 'Merchant'},
  [200, 201]
)
if (!legacy) {
  await call('/api/v1/extension/opentabs/enable', buyer, 'PUT')
  const options = await call(api + '/options', admin)
  assert.ok(options.wallets.some(w => w.value === receiver.id))
  await call(
    api + '/tabs',
    admin,
    'POST',
    {wallet: payer.id, name: 'Wrong owner'},
    400
  )
}
const tab = await call(
  path + '/tabs',
  admin,
  'POST',
  {
    wallet: receiver.id,
    name: 'Coffee',
    customer_name: 'Alex',
    reference: 'private',
    currency: 'sats',
    limit_type: 'hard',
    limit_amount: 200
  },
  201
)
const root = path + '/tabs/' + tab.id
const customer = path + '/public/tabs/' + tab.id
const charge = {
  entry_type: 'charge',
  amount: 150,
  description: 'Latte',
  source: 'tpos',
  source_id: 'counter',
  source_action: 'order_charge',
  metadata: JSON.stringify({
    source: 'tpos',
    tpos_id: 'counter',
    tpos_name: 'Counter',
    currency: 'sats',
    amount: 150,
    items: [{name: 'Latte', price: 140, tax: 10}],
    notes: '',
    internal_memo: 'private',
    created_at: new Date().toISOString()
  }),
  idempotency_key: 'order-101'
}
const first = await call(root + '/entries', admin, 'POST', charge, 201)
if (!legacy) {
  assert.ok(
    (await call(path + '/tabs', admin)).some(
      t => t.id === tab.id && t.wallet === receiver.id
    )
  )
  assert.equal(first.source_action, 'order_charge')
  assert.equal(first.source_id, 'counter')
  assert.equal(JSON.parse(first.metadata).items[0].tax, 10)
  assert.equal(
    (await call(root + '/entries', admin))[0].metadata,
    charge.metadata
  )
  assert.equal((await call(customer + '/entries'))[0].metadata, undefined)
  const retries = await Promise.all(
    [0, 1].map(() => call(root + '/entries', admin, 'POST', charge, 201))
  )
  assert.ok(retries.every(e => e.id === first.id))
  assert.equal((await call(root, admin)).balance, 150)
  await call(root, buyer, 'GET', undefined, 404)
  await call(root + '/entries', buyer, 'POST', charge, 404)
  await call(
    root + '/entries',
    admin,
    'POST',
    {entry_type: 'charge', amount: 55},
    400
  )
  const iso = new Date(tab.created_at * 1000).toISOString()
  const byTime = path + '/tabs/paginated?created_at=' + encodeURIComponent(iso)
  assert.equal((await call(byTime, admin)).data[0].id, tab.id)
  assert.equal(
    (await call(byTime + '&updated_at[lt]=' + tab.created_at, admin)).total,
    0
  )
  const entries = root + '/entries/paginated?created_at'
  assert.equal((await call(entries + '[ge]=' + first.created_at, admin)).total, 1)
  assert.equal((await call(entries + '[gt]=' + first.created_at, admin)).total, 0)
  await call(entries + '=2025-02-29', admin, 'GET', undefined, 400)
  const publicTab = await call(customer)
  assert.ok(!publicTab.wallet && !publicTab.reference)
  assert.equal((await call(customer + '/entries'))[0].source, undefined)
}
const browser = await chromium.launch()
try {
  const errors = []
  const ctx = await browser.newContext()
  await ctx.addCookies([
    {name: 'cookie_access_token', value: admin, url: base},
    {name: 'is_lnbits_user_authorized', value: 'true', url: base}
  ])
  const page = await ctx.newPage()
  await page.addInitScript(() => {
    if (window === window.top)
      localStorage.setItem('lnbits.disclaimerShown', 'true')
  })
  page.setDefaultTimeout(15000)
  page.on('pageerror', e => errors.push(e.message))
  page.on('console', m => {
    if (m.type() === 'error' || /content security policy/i.test(m.text()))
      errors.push(m.text())
  })
  const route = legacy ? '/tabs/' : '/ext/opentabs'
  for (const [name, width, height, dark] of [
    ['desktop', 1440, 950, false],
    ['mobile', 390, 844, true]
  ]) {
    await page.setViewportSize({width, height})
    await page.goto(base + route + '?dark=' + dark)
    const frame = legacy
      ? page
      : page.frameLocator('iframe.wasm-extension-frame')
    await frame.getByText('Coffee', {exact: true}).waitFor()
    await frame.locator(dark ? 'body.body--dark' : 'body.body--light').waitFor()
    await delay(500)
    if (process.env.CAPTURE)
      await page.screenshot({path: process.env.CAPTURE + '/' + name + '.png'})
    if (!legacy) {
      await frame
        .locator('button')
        .filter({hasText: 'expand_more'})
        .first()
        .click()
      await frame.getByText('Latte', {exact: true}).waitFor()
      await frame.getByRole('button', {name: 'New Tab'}).click()
      await frame.getByRole('button', {name: 'Cancel'}).click()
    }
    await page.goto(
      base + (legacy ? route : route + '/') + tab.id + '?dark=' + dark
    )
    await frame.getByRole('button', {name: 'Pay Tab'}).waitFor()
    await delay(500)
    if (process.env.CAPTURE)
      await page.screenshot({
        path: process.env.CAPTURE + '/public-' + name + '.png'
      })
    if (!legacy && dark) {
      await frame.getByRole('button', {name: 'Pay Tab'}).click()
      const wait = page.waitForResponse(
        r => r.url().endsWith('/settlements') && r.request().method() === 'POST'
      )
      await frame.getByRole('button', {name: 'Generate Invoice'}).click()
      const invoice = await (await wait).json()
      assert.ok(invoice.payment_request)
      await frame.locator('.q-dialog svg').first().waitFor()
      const retry = await call(
        customer + '/settlements',
        null,
        'POST',
        {method: 'cash', amount: 150},
        201
      )
      assert.equal(retry.payment_request, invoice.payment_request)
      await call(
        root + '/settlements',
        admin,
        'POST',
        {method: 'cash', amount: 1},
        400
      )
      await call(
        '/api/v1/payments',
        null,
        'POST',
        {out: true, bolt11: invoice.payment_request},
        520,
        empty.adminkey
      )
      assert.equal((await call(customer)).balance, 150)
      await call(
        '/api/v1/payments',
        null,
        'POST',
        {out: true, bolt11: invoice.payment_request},
        [200, 201],
        payer.adminkey
      )
      await frame.getByText('Payment Received', {exact: true}).waitFor()
      assert.equal((await call(customer)).balance, 0)
      assert.equal((await call(customer)).status, 'closed')
      assert.equal((await call(customer + '/entries')).length, 2)
      await call(root + '/archive', admin, 'POST', {})
      await call(customer, null, 'GET', undefined, 404)
    }
    console.log('Verified', name)
  }
  if (!legacy) {
    assert.deepEqual(errors, [])
    const test = await call(
      path + '/tabs',
      admin,
      'POST',
      {wallet: receiver.id, name: 'Manual'},
      201
    )
    const ledger = path + '/tabs/' + test.id
    await call(ledger, admin, 'PUT', {name: 'Counter', currency: 'sats'})
    const cart = JSON.parse(charge.metadata)
    cart.items = Array.from({length: 200}, (_, index) => ({
      name: 'Latte ' + index,
      description: 'Oat milk and extra espresso',
      quantity: 1,
      price: 0.7,
      tax: 0.05
    }))
    const big = {...charge, metadata: JSON.stringify(cart)}
    assert.ok(Buffer.byteLength(big.metadata) > 4096)
    const [order, retry] = await Promise.all(
      [0, 1].map(() => call(ledger + '/entries', admin, 'POST', big, 201))
    )
    assert.equal(order.id, retry.id)
    assert.equal(order.metadata, big.metadata)
    const details = await call(ledger + '/entries/paginated', admin)
    assert.equal(details.total, 1)
    assert.equal(details.data[0].metadata, big.metadata)
    const summary = await call(
      ledger + '/entries/paginated?include_metadata=false',
      admin
    )
    assert.equal(summary.data[0].metadata, undefined)
    const shared = await call(path + '/public/tabs/' + test.id + '/entries')
    assert.equal(shared[0].metadata, undefined)
    assert.ok(!JSON.stringify(shared).includes(cart.internal_memo))
    await call(ledger + '/entries', buyer, 'GET', undefined, 404)
    await call(
      ledger + '/entries',
      admin,
      'POST',
      {...big, idempotency_key: 'too-large', metadata: 'x'.repeat(131073)},
      400
    )
    assert.equal((await call(ledger, admin)).balance, 150)
    await call(ledger + '/status', admin, 'POST', {status: 'suspended'})
    await call(
      ledger + '/entries',
      admin,
      'POST',
      {entry_type: 'charge', amount: 1},
      400
    )
    const cash = {
      method: 'cash',
      amount: 50,
      idempotency_key: 'cash-1',
      metadata: big.metadata
    }
    const [a, b] = await Promise.all(
      [0, 1].map(() => call(ledger + '/settlements', admin, 'POST', cash, 201))
    )
    assert.equal(a.settlement.id, b.settlement.id)
    assert.equal(a.settlement.metadata, big.metadata)
    const times = new URLSearchParams({
      'created_at[ge]': String(a.settlement.created_at),
      'updated_at[le]': new Date(a.settlement.updated_at * 1000).toISOString()
    })
    const payments = ledger + '/settlements/paginated?'
    assert.equal((await call(payments + times, admin)).total, 1)
    times.set('updated_at[ne]', String(a.settlement.updated_at))
    assert.equal((await call(payments + times, admin)).total, 0)
    const reduced = await call(
      ledger + '/settlements?include_metadata=false',
      admin
    )
    assert.equal(reduced[0].metadata, undefined)
    assert.equal((await call(ledger, admin)).balance, 100)
    assert.equal(
      (await call(path + '/settlements/' + a.settlement.id, admin)).status,
      'completed'
    )
    await call(
      path + '/settlements/' + a.settlement.id + '/cancel',
      admin,
      'POST',
      {},
      400
    )
    // Independent payments compete for the last 100 sats. Only one can post.
    const competing = await Promise.all(
      ['counter-1', 'counter-2'].map(key =>
        call(
          ledger + '/settlements',
          admin,
          'POST',
          {method: 'card', amount: 100, idempotency_key: key},
          [201, 400]
        )
      )
    )
    assert.equal(competing.filter(r => r.settlement).length, 1)
    assert.equal((await call(ledger + '/settlements', admin)).length, 2)
    assert.equal((await call(ledger + '/entries', admin)).length, 3)
    assert.equal((await call(ledger, admin)).balance, 0)
    assert.equal((await call(ledger, admin)).status, 'closed')
    await call(ledger, admin, 'DELETE', undefined, 400)
    const temp = await call(
      path + '/tabs',
      admin,
      'POST',
      {wallet: receiver.id, name: 'Empty'},
      201
    )
    await call(path + '/tabs/' + temp.id, admin, 'DELETE')
    console.log(
      'Verified date filters, private 200-item TPoS carts, manual settlement and idempotent concurrent requests.'
    )
  }
} finally {
  await browser.close()
}
