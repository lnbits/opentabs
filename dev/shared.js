const bridge = window.opentabsBridge
const notify = error =>
  bridge.request({
    action: 'ui.notify',
    level: 'negative',
    message: error.message
  })
const request = async (method, path, _, body) => ({
  data: await bridge.call(path, method, body)
})
const confirmDialog = message => Quasar.Dialog.create({message, cancel: true})
function relativeTime(seconds) {
  const delta = Number(seconds) - Date.now() / 1000
  for (const [unit, amount] of [
    ['year', 31536000],
    ['month', 2592000],
    ['day', 86400],
    ['hour', 3600],
    ['minute', 60],
    ['second', 1]
  ]) {
    if (Math.abs(delta) >= amount || unit === 'second')
      return new Intl.RelativeTimeFormat().format(
        Math.round(delta / amount),
        unit
      )
  }
}
function filters(table, props) {
  const p = (table.pagination = props?.pagination || table.pagination)
  const limit = p.rowsPerPage || 1000
  return new URLSearchParams({
    limit,
    offset: limit * (p.page - 1),
    sortby: p.sortBy || 'updated_at',
    direction: p.descending ? 'desc' : 'asc',
    search: table.search || ''
  })
}
function exportCSV(cols, rows, filename) {
  return bridge
    .request({
      action: 'ui.download_csv',
      filename,
      columns: cols.map(c => c.label),
      rows: rows.map(r =>
        cols.map(c =>
          String(
            (typeof c.field === 'function' ? c.field(r) : r[c.field]) ?? ''
          )
        )
      )
    })
    .catch(notify)
}

const openLink = url =>
  bridge.request({action: 'navigation.open_new_tab', url}).catch(notify)
const formatCurrency = (amount, currency) =>
  new Intl.NumberFormat(undefined, {style: 'currency', currency}).format(amount)
