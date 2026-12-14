// Generated from dev/public.vue and dev/public.js
;(() => {
  const render = (() => {
const { createElementVNode: _createElementVNode, toDisplayString: _toDisplayString, openBlock: _openBlock, createElementBlock: _createElementBlock, createCommentVNode: _createCommentVNode, resolveComponent: _resolveComponent, withCtx: _withCtx, createVNode: _createVNode, renderList: _renderList, Fragment: _Fragment, createTextVNode: _createTextVNode, createBlock: _createBlock, resolveDirective: _resolveDirective, withDirectives: _withDirectives } = Vue

return function render(_ctx, _cache) {
  const _component_q_card_section = _resolveComponent("q-card-section")
  const _component_q_item_label = _resolveComponent("q-item-label")
  const _component_q_item_section = _resolveComponent("q-item-section")
  const _component_q_item = _resolveComponent("q-item")
  const _component_q_list = _resolveComponent("q-list")
  const _component_q_btn = _resolveComponent("q-btn")
  const _component_q_card_actions = _resolveComponent("q-card-actions")
  const _component_q_banner = _resolveComponent("q-banner")
  const _component_q_card = _resolveComponent("q-card")
  const _component_q_icon = _resolveComponent("q-icon")
  const _component_q_input = _resolveComponent("q-input")
  const _component_q_dialog = _resolveComponent("q-dialog")
  const _component_invoice_qr = _resolveComponent("invoice-qr")
  const _directive_close_popup = _resolveDirective("close-popup")

  return (_openBlock(), _createElementBlock("div", { class: "row q-col-gutter-md justify-center" }, [
    _createElementVNode("div", { class: "col-12 col-md-6 col-lg-5 q-gutter-y-md" }, [
      _createVNode(_component_q_card, null, {
        default: _withCtx(() => [
          _createVNode(_component_q_card_section, null, {
            default: _withCtx(() => [
              _createElementVNode("div", { class: "text-overline" }, "Customer Settlement"),
              _createElementVNode("div", {
                class: "text-h4",
                textContent: _toDisplayString(_ctx.tab.name || 'Tab')
              }, null, 8 /* PROPS */, ["textContent"]),
              (_ctx.tab.customer_name)
                ? (_openBlock(), _createElementBlock("div", {
                    key: 0,
                    class: "text-subtitle1 q-mt-xs",
                    textContent: _toDisplayString(_ctx.tab.customer_name)
                  }, null, 8 /* PROPS */, ["textContent"]))
                : _createCommentVNode("v-if", true)
            ]),
            _: 1 /* STABLE */
          }),
          _createVNode(_component_q_card_section, null, {
            default: _withCtx(() => [
              _createElementVNode("div", { class: "text-subtitle2" }, "Entries"),
              _createVNode(_component_q_list, { dense: "" }, {
                default: _withCtx(() => [
                  (_openBlock(true), _createElementBlock(_Fragment, null, _renderList(_ctx.tab.entries, (entry) => {
                    return (_openBlock(), _createBlock(_component_q_item, {
                      key: entry.id
                    }, {
                      default: _withCtx(() => [
                        _createVNode(_component_q_item_section, null, {
                          default: _withCtx(() => [
                            _createVNode(_component_q_item_label, {
                              textContent: _toDisplayString(entry.description || 'Entry')
                            }, null, 8 /* PROPS */, ["textContent"]),
                            (entry.quantity != null)
                              ? (_openBlock(), _createBlock(_component_q_item_label, {
                                  key: 0,
                                  caption: ""
                                }, {
                                  default: _withCtx(() => [
                                    _createTextVNode(" Quantity: " + _toDisplayString(entry.quantity) + " " + _toDisplayString(entry.unit_label || ''), 1 /* TEXT */)
                                  ]),
                                  _: 2 /* DYNAMIC */
                                }, 1024 /* DYNAMIC_SLOTS */))
                              : _createCommentVNode("v-if", true)
                          ]),
                          _: 2 /* DYNAMIC */
                        }, 1024 /* DYNAMIC_SLOTS */),
                        _createVNode(_component_q_item_section, { side: "" }, {
                          default: _withCtx(() => [
                            _createVNode(_component_q_item_label, {
                              textContent: _toDisplayString(_ctx.formatAmount(entry.amount, _ctx.tab.currency))
                            }, null, 8 /* PROPS */, ["textContent"])
                          ]),
                          _: 2 /* DYNAMIC */
                        }, 1024 /* DYNAMIC_SLOTS */)
                      ]),
                      _: 2 /* DYNAMIC */
                    }, 1024 /* DYNAMIC_SLOTS */))
                  }), 128 /* KEYED_FRAGMENT */)),
                  (!_ctx.tab.entries || _ctx.tab.entries.length === 0)
                    ? (_openBlock(), _createBlock(_component_q_item, { key: 0 }, {
                        default: _withCtx(() => [
                          _createVNode(_component_q_item_section, { class: "text-center" }, {
                            default: _withCtx(() => [
                              _createVNode(_component_q_item_label, { caption: "" }, {
                                default: _withCtx(() => [
                                  _createTextVNode("No entries found.")
                                ]),
                                _: 1 /* STABLE */
                              })
                            ]),
                            _: 1 /* STABLE */
                          })
                        ]),
                        _: 1 /* STABLE */
                      }))
                    : _createCommentVNode("v-if", true)
                ]),
                _: 1 /* STABLE */
              })
            ]),
            _: 1 /* STABLE */
          }),
          _createVNode(_component_q_card_section, { class: "q-pt-none" }, {
            default: _withCtx(() => [
              _createTextVNode(" Outstanding balance: "),
              _createElementVNode("span", {
                class: "text-weight-medium",
                textContent: _toDisplayString(_ctx.formatAmount(_ctx.tab.balance || 0, _ctx.tab.currency))
              }, null, 8 /* PROPS */, ["textContent"])
            ]),
            _: 1 /* STABLE */
          }),
          (_ctx.tab.status !== 'closed' && (_ctx.tab.balance || 0) > 0)
            ? (_openBlock(), _createBlock(_component_q_card_actions, {
                key: 0,
                align: "right",
                class: "q-pa-md"
              }, {
                default: _withCtx(() => [
                  _createVNode(_component_q_btn, {
                    unelevated: "",
                    color: "primary",
                    onClick: _ctx.openFormDialog
                  }, {
                    default: _withCtx(() => [
                      _createTextVNode(" Pay Tab ")
                    ]),
                    _: 1 /* STABLE */
                  }, 8 /* PROPS */, ["onClick"])
                ]),
                _: 1 /* STABLE */
              }))
            : (_ctx.tab.status === 'closed' || (_ctx.tab.balance || 0) <= 0)
              ? (_openBlock(), _createBlock(_component_q_card_section, {
                  key: 1,
                  class: "q-pt-none"
                }, {
                  default: _withCtx(() => [
                    _createVNode(_component_q_banner, {
                      dense: "",
                      rounded: "",
                      class: "text-positive"
                    }, {
                      default: _withCtx(() => [
                        _createTextVNode(" This tab is settled. ")
                      ]),
                      _: 1 /* STABLE */
                    })
                  ]),
                  _: 1 /* STABLE */
                }))
              : _createCommentVNode("v-if", true)
        ]),
        _: 1 /* STABLE */
      }),
      (_ctx.invoicePaid)
        ? (_openBlock(), _createBlock(_component_q_card, { key: 0 }, {
            default: _withCtx(() => [
              _createVNode(_component_q_card_section, { class: "text-center" }, {
                default: _withCtx(() => [
                  _createVNode(_component_q_icon, {
                    name: "check_circle",
                    color: "positive",
                    size: "64px"
                  }),
                  _createElementVNode("div", { class: "text-h6 q-mt-sm" }, "Payment Received"),
                  _createElementVNode("div", { class: "text-body2" }, "The tab balance has been refreshed.")
                ]),
                _: 1 /* STABLE */
              })
            ]),
            _: 1 /* STABLE */
          }))
        : _createCommentVNode("v-if", true)
    ]),
    _createElementVNode("div", { class: "col-12 col-md-4 col-lg-3 q-gutter-y-md" }, [
      _createVNode(_component_q_card, null, {
        default: _withCtx(() => [
          _createVNode(_component_q_card_section, null, {
            default: _withCtx(() => [
              _createElementVNode("div", { class: "text-subtitle2" }, "Tab Summary")
            ]),
            _: 1 /* STABLE */
          }),
          _createVNode(_component_q_list, { separator: "" }, {
            default: _withCtx(() => [
              _createVNode(_component_q_item, null, {
                default: _withCtx(() => [
                  _createVNode(_component_q_item_section, null, {
                    default: _withCtx(() => [
                      _createVNode(_component_q_item_label, { caption: "" }, {
                        default: _withCtx(() => [
                          _createTextVNode("Customer")
                        ]),
                        _: 1 /* STABLE */
                      }),
                      _createVNode(_component_q_item_label, {
                        textContent: _toDisplayString(_ctx.tab.customer_name || '-')
                      }, null, 8 /* PROPS */, ["textContent"])
                    ]),
                    _: 1 /* STABLE */
                  })
                ]),
                _: 1 /* STABLE */
              }),
              _createVNode(_component_q_item, null, {
                default: _withCtx(() => [
                  _createVNode(_component_q_item_section, null, {
                    default: _withCtx(() => [
                      _createVNode(_component_q_item_label, { caption: "" }, {
                        default: _withCtx(() => [
                          _createTextVNode("Status")
                        ]),
                        _: 1 /* STABLE */
                      }),
                      _createVNode(_component_q_item_label, {
                        class: "text-capitalize",
                        textContent: _toDisplayString(_ctx.tab.status || '-')
                      }, null, 8 /* PROPS */, ["textContent"])
                    ]),
                    _: 1 /* STABLE */
                  })
                ]),
                _: 1 /* STABLE */
              }),
              _createVNode(_component_q_item, null, {
                default: _withCtx(() => [
                  _createVNode(_component_q_item_section, null, {
                    default: _withCtx(() => [
                      _createVNode(_component_q_item_label, { caption: "" }, {
                        default: _withCtx(() => [
                          _createTextVNode("Currency")
                        ]),
                        _: 1 /* STABLE */
                      }),
                      _createVNode(_component_q_item_label, {
                        class: "text-uppercase",
                        textContent: _toDisplayString(_ctx.tab.currency || '-')
                      }, null, 8 /* PROPS */, ["textContent"])
                    ]),
                    _: 1 /* STABLE */
                  })
                ]),
                _: 1 /* STABLE */
              })
            ]),
            _: 1 /* STABLE */
          })
        ]),
        _: 1 /* STABLE */
      })
    ]),
    _createVNode(_component_q_dialog, {
      modelValue: _ctx.formDialog.show,
      "onUpdate:modelValue": $event => ((_ctx.formDialog.show) = $event),
      position: "top",
      onHide: _ctx.closeFormDialog
    }, {
      default: _withCtx(() => [
        _createVNode(_component_q_card, { class: "q-pa-lg q-pt-xl lnbits__dialog-card" }, {
          default: _withCtx(() => [
            _createElementVNode("div", { class: "q-gutter-md" }, [
              _createElementVNode("div", { class: "text-h5" }, "Create Payment"),
              _createVNode(_component_q_input, {
                filled: "",
                dense: "",
                modelValue: _ctx.formDialog.data.amount,
                "onUpdate:modelValue": $event => ((_ctx.formDialog.data.amount) = $event),
                modelModifiers: { number: true },
                type: "number",
                label: 'Amount (' + (_ctx.tab.currency || 'sats') + ')',
                step: _ctx.amountStep(_ctx.tab.currency || 'sats'),
                mask: _ctx.amountMask(_ctx.tab.currency || 'sats'),
                "fill-mask": "0",
                "reverse-fill-mask": "",
                rules: [val => _ctx.validAmount(val) || 'Enter a valid amount']
              }, {
                append: _withCtx(() => [
                  _createElementVNode("span", {
                    class: "text-caption",
                    textContent: _toDisplayString(_ctx.tab.currency || 'sats')
                  }, null, 8 /* PROPS */, ["textContent"])
                ]),
                _: 1 /* STABLE */
              }, 8 /* PROPS */, ["modelValue", "onUpdate:modelValue", "label", "step", "mask", "rules"]),
              _createVNode(_component_q_input, {
                filled: "",
                dense: "",
                modelValue: _ctx.formDialog.data.reference,
                "onUpdate:modelValue": $event => ((_ctx.formDialog.data.reference) = $event),
                modelModifiers: { trim: true },
                label: "Reference"
              }, null, 8 /* PROPS */, ["modelValue", "onUpdate:modelValue"]),
              _createElementVNode("div", { class: "row q-mt-lg" }, [
                _createVNode(_component_q_btn, {
                  unelevated: "",
                  color: "primary",
                  type: "button",
                  onClick: _ctx.submitSettlement,
                  disable: _ctx.formDialog.data.amount == null
                }, {
                  default: _withCtx(() => [
                    _createTextVNode(" Generate Invoice ")
                  ]),
                  _: 1 /* STABLE */
                }, 8 /* PROPS */, ["onClick", "disable"]),
                _withDirectives((_openBlock(), _createBlock(_component_q_btn, {
                  flat: "",
                  color: "grey",
                  class: "q-ml-auto"
                }, {
                  default: _withCtx(() => [
                    _createTextVNode(" Cancel ")
                  ]),
                  _: 1 /* STABLE */
                })), [
                  [_directive_close_popup]
                ])
              ])
            ])
          ]),
          _: 1 /* STABLE */
        })
      ]),
      _: 1 /* STABLE */
    }, 8 /* PROPS */, ["modelValue", "onUpdate:modelValue", "onHide"]),
    (_ctx.qrCodeDialog.data.payment_request)
      ? (_openBlock(), _createBlock(_component_q_dialog, {
          key: 0,
          modelValue: _ctx.qrCodeDialog.show,
          "onUpdate:modelValue": $event => ((_ctx.qrCodeDialog.show) = $event),
          position: "top",
          onHide: _ctx.closeQrCodeDialog
        }, {
          default: _withCtx(() => [
            _createVNode(_component_q_card, { class: "q-pa-lg q-pt-xl lnbits__dialog-card text-center" }, {
              default: _withCtx(() => [
                _createElementVNode("div", { class: "text-subtitle1 q-mb-md" }, [
                  _createElementVNode("span", {
                    class: "text-h6",
                    textContent: _toDisplayString(_ctx.formatAmount(_ctx.qrCodeDialog.data.amount, _ctx.tab.currency))
                  }, null, 8 /* PROPS */, ["textContent"])
                ]),
                _createVNode(_component_invoice_qr, {
                  size: 260,
                  margin: 3,
                  "render-as": "svg",
                  value: 'lightning:' + _ctx.qrCodeDialog.data.payment_request
                }, null, 8 /* PROPS */, ["value"]),
                _createElementVNode("div", { class: "row q-mt-md" }, [
                  _createVNode(_component_q_btn, {
                    outline: "",
                    color: "grey",
                    onClick: _ctx.copyPaymentRequest
                  }, {
                    default: _withCtx(() => [
                      _createTextVNode(" Copy Invoice ")
                    ]),
                    _: 1 /* STABLE */
                  }, 8 /* PROPS */, ["onClick"]),
                  _withDirectives((_openBlock(), _createBlock(_component_q_btn, {
                    flat: "",
                    color: "grey",
                    class: "q-ml-auto"
                  }, {
                    default: _withCtx(() => [
                      _createTextVNode("Close")
                    ]),
                    _: 1 /* STABLE */
                  })), [
                    [_directive_close_popup]
                  ])
                ])
              ]),
              _: 1 /* STABLE */
            })
          ]),
          _: 1 /* STABLE */
        }, 8 /* PROPS */, ["modelValue", "onUpdate:modelValue", "onHide"]))
      : _createCommentVNode("v-if", true)
  ]))
}
  })()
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

const page = {
  render,
  data() {
    return {
      tabId: null,
      tab: {},
      paymentHash: '',
      invoicePaid: false,
      formDialog: {
        show: false,
        data: {
          amount: null,
          reference: ''
        }
      },
      qrCodeDialog: {
        show: false,
        data: {
          amount: null,
          settlement_id: '',
          payment_request: ''
        },
        dismissMsg: null
      }
    }
  },
  methods: {
    isSatsCurrency(currency) {
      return (currency || 'sats').toLowerCase() === 'sats'
    },
    amountScale(currency) {
      if (this.isSatsCurrency(currency)) return 1
      try {
        const digits = new Intl.NumberFormat(undefined, {
          style: 'currency',
          currency: (currency || '').toUpperCase()
        }).resolvedOptions().maximumFractionDigits
        return 10 ** digits
      } catch {
        return 100
      }
    },
    mapPublicTab(tab) {
      const currency = tab?.currency || 'sats'
      return {
        ...(tab || {}),
        currency,
        balance: this.normalizeAmount(currency, tab?.balance) || 0
      }
    },
    mapPublicEntries(entries, currency) {
      return (entries || []).map(entry => ({
        ...entry,
        amount: this.normalizeAmount(currency, entry?.amount) ?? 0
      }))
    },
    amountStep(currency) {
      return this.isSatsCurrency(currency) ? '1' : '0.01'
    },
    amountMask(currency) {
      return this.isSatsCurrency(currency) ? '#' : '#.##'
    },
    normalizeAmount(currency, value) {
      if (value === null || value === undefined || value === '') return null
      const parsed = Number(value)
      if (Number.isNaN(parsed)) return null
      if (this.isSatsCurrency(currency)) return parsed
      const scale = this.amountScale(currency)
      return Math.round(parsed * scale) / scale
    },
    validAmount(value) {
      return (
        value !== null &&
        value !== undefined &&
        value !== '' &&
        Number(value) > 0
      )
    },
    formatAmount(amount, currency) {
      if (this.isSatsCurrency(currency)) {
        return `${Number(amount || 0).toLocaleString()} sats`
      }
      return formatCurrency(amount || 0, currency)
    },
    async fetchTab() {
      try {
        const {data} = await request('GET', `/public/tabs/${this.tabId}`)
        this.tab = this.mapPublicTab(data)
      } catch (error) {
        notify(error)
      }
    },
    async fetchEntries() {
      try {
        const {data} = await request(
          'GET',
          `/public/tabs/${this.tabId}/entries`
        )
        this.tab.entries = this.mapPublicEntries(
          data,
          this.tab.currency || 'sats'
        )
      } catch (error) {
        notify(error)
      }
    },
    openFormDialog() {
      this.formDialog.show = true
      this.formDialog.data.amount = this.tab.balance || null
      this.formDialog.data.reference = ''
    },
    closeFormDialog() {
      this.formDialog.show = false
    },
    closeQrCodeDialog() {
      this.qrCodeDialog.show = false
      this.unwatch?.()
      if (this.qrCodeDialog.dismissMsg) {
        this.qrCodeDialog.dismissMsg()
        this.qrCodeDialog.dismissMsg = null
      }
    },
    async submitSettlement() {
      try {
        const payload = {
          amount: this.normalizeAmount(
            this.tab.currency || 'sats',
            this.formDialog.data.amount
          ),
          reference: this.formDialog.data.reference
        }
        const {data} = await request(
          'POST',
          `/public/tabs/${this.tabId}/settlements`,
          null,
          payload
        )

        if (!data.payment_request) {
          throw new Error('No payment request received')
        }

        this.formDialog.show = false
        this.invoicePaid = false
        this.paymentHash = data.settlement?.payment_hash || ''
        const settlementAmount = this.normalizeAmount(
          this.tab.currency || 'sats',
          data.settlement?.amount
        )
        this.qrCodeDialog.data = {
          amount: settlementAmount ?? payload.amount,
          settlement_id: data.settlement?.id || '',
          payment_request: data.payment_request
        }
        this.qrCodeDialog.show = true

        if (this.paymentHash) {
          this.subscribeToPaymentWs(this.paymentHash)
        }

        this.qrCodeDialog.dismissMsg = Quasar.Notify.create({
          timeout: 0,
          message: 'Waiting for payment...'
        })
      } catch (error) {
        notify(error)
      }
    },
    async subscribeToPaymentWs(paymentHash) {
      this.unwatch?.()
      const port = await bridge.connect()
      let busy = false
      const check = async () => {
        if (busy || !this.qrCodeDialog.show) return
        busy = true
        try {
          const state = await bridge.call(
            '/public/tabs/' + this.tabId + '/payments/' + paymentHash
          )
          if (state.status === 'pending') return
          this.closeQrCodeDialog()
          if (state.status !== 'completed') {
            notify(new Error('Payment failed or expired.'))
            return
          }
          this.invoicePaid = true
          Quasar.Notify.create({type: 'positive', message: 'Invoice Paid!'})
          await this.fetchTab()
          await this.fetchEntries()
        } catch (e) {
          notify(e)
        } finally {
          busy = false
        }
      }
      const receive = ({data}) => {
        if (
          data?.type === 'lnbits-extension:event' &&
          data.paymentHash === paymentHash
        )
          check()
      }
      port.addEventListener('message', receive)
      const poll = setInterval(check, 4000)
      this.unwatch = () => {
        clearInterval(poll)
        port.removeEventListener('message', receive)
        bridge
          .request({action: 'payment.unsubscribe', subscriptionId: paymentHash})
          .catch(notify)
        this.unwatch = null
      }
      await bridge
        .request({
          action: 'payment.subscribe',
          subscriptionId: paymentHash,
          paymentHash
        })
        .catch(notify)
      check()
    },
    copyPaymentRequest() {
      const invoice = this.qrCodeDialog.data.payment_request
      if (invoice)
        Quasar.copyToClipboard('lightning:' + invoice)
          .then(() => Quasar.Notify.create('Invoice copied'))
          .catch(notify)
    }
  },
  async created() {
    this.tabId = (await bridge.request({action: 'context'})).routeParams.tabId
    await this.fetchTab()
    await this.fetchEntries()
  }
}

const app=Vue.createApp(page)
app.use(Quasar)
if (window.QrcodeVue)app.component('invoice-qr',window.QrcodeVue.default)
app.mount('#opentabs')
bridge.followTheme().catch(notify)
})()
