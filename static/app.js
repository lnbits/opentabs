// Generated from dev/app.vue and dev/app.js
;(() => {
  const render = (() => {
const { createElementVNode: _createElementVNode, createTextVNode: _createTextVNode, resolveComponent: _resolveComponent, withCtx: _withCtx, createVNode: _createVNode, openBlock: _openBlock, createBlock: _createBlock, createCommentVNode: _createCommentVNode, renderList: _renderList, Fragment: _Fragment, createElementBlock: _createElementBlock, toDisplayString: _toDisplayString, withModifiers: _withModifiers, resolveDirective: _resolveDirective, withDirectives: _withDirectives } = Vue

return function render(_ctx, _cache) {
  const _component_q_btn = _resolveComponent("q-btn")
  const _component_q_card_section = _resolveComponent("q-card-section")
  const _component_q_card = _resolveComponent("q-card")
  const _component_q_icon = _resolveComponent("q-icon")
  const _component_q_input = _resolveComponent("q-input")
  const _component_q_select = _resolveComponent("q-select")
  const _component_q_th = _resolveComponent("q-th")
  const _component_q_tr = _resolveComponent("q-tr")
  const _component_q_tooltip = _resolveComponent("q-tooltip")
  const _component_q_td = _resolveComponent("q-td")
  const _component_q_table = _resolveComponent("q-table")
  const _component_q_separator = _resolveComponent("q-separator")
  const _component_q_expansion_item = _resolveComponent("q-expansion-item")
  const _component_q_dialog = _resolveComponent("q-dialog")
  const _component_q_banner = _resolveComponent("q-banner")
  const _directive_close_popup = _resolveDirective("close-popup")

  return (_openBlock(), _createElementBlock("div", { class: "row q-col-gutter-md content-start" }, [
    _createElementVNode("div", { class: "col-12 col-lg-9" }, [
      _createVNode(_component_q_card, null, {
        default: _withCtx(() => [
          _createVNode(_component_q_card_section, { class: "row items-center no-wrap" }, {
            default: _withCtx(() => [
              _createElementVNode("div", { class: "col" }, [
                _createElementVNode("h5", { class: "text-subtitle1 q-my-none" }, "Tabs"),
                _createElementVNode("div", { class: "text-caption" }, " Reusable merchant ledger with deferred settlement. ")
              ]),
              _createElementVNode("div", { class: "col-auto row q-gutter-sm" }, [
                _createVNode(_component_q_btn, {
                  flat: "",
                  color: "grey",
                  icon: "file_download",
                  onClick: _ctx.exportTabsCSV
                }, {
                  default: _withCtx(() => [
                    _createTextVNode(" Export CSV ")
                  ]),
                  _: 1 /* STABLE */
                }, 8 /* PROPS */, ["onClick"]),
                _createVNode(_component_q_btn, {
                  unelevated: "",
                  color: "primary",
                  onClick: _ctx.showCreateTabDialog
                }, {
                  default: _withCtx(() => [
                    _createTextVNode(" New Tab ")
                  ]),
                  _: 1 /* STABLE */
                }, 8 /* PROPS */, ["onClick"])
              ])
            ]),
            _: 1 /* STABLE */
          })
        ]),
        _: 1 /* STABLE */
      }),
      _createVNode(_component_q_card, { class: "q-mt-md" }, {
        default: _withCtx(() => [
          _createVNode(_component_q_card_section, null, {
            default: _withCtx(() => [
              _createElementVNode("div", { class: "row q-col-gutter-md q-mb-md" }, [
                _createElementVNode("div", { class: "col-12 col-md-5" }, [
                  _createVNode(_component_q_input, {
                    modelValue: _ctx.tabsTable.search,
                    "onUpdate:modelValue": $event => ((_ctx.tabsTable.search) = $event),
                    dense: "",
                    filled: "",
                    label: "Search tabs"
                  }, {
                    prepend: _withCtx(() => [
                      _createVNode(_component_q_icon, { name: "search" })
                    ]),
                    append: _withCtx(() => [
                      (_ctx.tabsTable.search)
                        ? (_openBlock(), _createBlock(_component_q_icon, {
                            key: 0,
                            name: "close",
                            class: "cursor-pointer",
                            onClick: $event => (_ctx.tabsTable.search = '')
                          }, null, 8 /* PROPS */, ["onClick"]))
                        : _createCommentVNode("v-if", true)
                    ]),
                    _: 1 /* STABLE */
                  }, 8 /* PROPS */, ["modelValue", "onUpdate:modelValue"])
                ]),
                _createElementVNode("div", { class: "col-12 col-sm-6 col-md-3" }, [
                  _createVNode(_component_q_select, {
                    modelValue: _ctx.filters.status,
                    "onUpdate:modelValue": $event => ((_ctx.filters.status) = $event),
                    dense: "",
                    filled: "",
                    "emit-value": "",
                    "map-options": "",
                    clearable: "",
                    options: _ctx.statusOptions,
                    label: "Status"
                  }, null, 8 /* PROPS */, ["modelValue", "onUpdate:modelValue", "options"])
                ])
              ]),
              _createVNode(_component_q_table, {
                dense: "",
                flat: "",
                "row-key": "id",
                rows: _ctx.tabsList,
                columns: _ctx.tabsTable.columns,
                pagination: _ctx.tabsTable.pagination,
                "onUpdate:pagination": $event => ((_ctx.tabsTable.pagination) = $event),
                loading: _ctx.tabsTable.loading,
                onRequest: _ctx.getTabs
              }, {
                header: _withCtx((props) => [
                  _createVNode(_component_q_tr, { props: props }, {
                    default: _withCtx(() => [
                      _createVNode(_component_q_th, { "auto-width": "" }),
                      _createVNode(_component_q_th, { "auto-width": "" }),
                      (_openBlock(true), _createElementBlock(_Fragment, null, _renderList(props.cols, (col) => {
                        return (_openBlock(), _createBlock(_component_q_th, {
                          key: col.name,
                          props: props,
                          textContent: _toDisplayString(col.label)
                        }, null, 8 /* PROPS */, ["props", "textContent"]))
                      }), 128 /* KEYED_FRAGMENT */))
                    ]),
                    _: 2 /* DYNAMIC */
                  }, 1032 /* PROPS, DYNAMIC_SLOTS */, ["props"])
                ]),
                body: _withCtx((props) => [
                  _createVNode(_component_q_tr, { props: props }, {
                    default: _withCtx(() => [
                      _createVNode(_component_q_td, { "auto-width": "" }, {
                        default: _withCtx(() => [
                          _createVNode(_component_q_btn, {
                            size: "sm",
                            color: "accent",
                            round: "",
                            dense: "",
                            onClick: $event => (_ctx.toggleTabExpansion(props)),
                            icon: props.expand ? 'expand_less' : 'expand_more'
                          }, {
                            default: _withCtx(() => [
                              _createVNode(_component_q_tooltip, null, {
                                default: _withCtx(() => [
                                  _createTextVNode("Entries")
                                ]),
                                _: 1 /* STABLE */
                              })
                            ]),
                            _: 1 /* STABLE */
                          }, 8 /* PROPS */, ["onClick", "icon"])
                        ]),
                        _: 2 /* DYNAMIC */
                      }, 1024 /* DYNAMIC_SLOTS */),
                      _createVNode(_component_q_td, { "auto-width": "" }, {
                        default: _withCtx(() => [
                          _createVNode(_component_q_btn, {
                            flat: "",
                            dense: "",
                            size: "sm",
                            icon: "launch",
                            color: "primary",
                            onClick: _withModifiers($event => (_ctx.openLink('/ext/opentabs/'+props.row.id)), ["stop"])
                          }, {
                            default: _withCtx(() => [
                              _createVNode(_component_q_tooltip, null, {
                                default: _withCtx(() => [
                                  _createTextVNode("Open public page")
                                ]),
                                _: 1 /* STABLE */
                              })
                            ]),
                            _: 1 /* STABLE */
                          }, 8 /* PROPS */, ["onClick"]),
                          _createVNode(_component_q_btn, {
                            flat: "",
                            dense: "",
                            size: "sm",
                            icon: "edit",
                            color: "blue",
                            onClick: _withModifiers($event => (_ctx.showEditTabDialog(props.row)), ["stop"])
                          }, {
                            default: _withCtx(() => [
                              _createVNode(_component_q_tooltip, null, {
                                default: _withCtx(() => [
                                  _createTextVNode("Edit tab")
                                ]),
                                _: 1 /* STABLE */
                              })
                            ]),
                            _: 1 /* STABLE */
                          }, 8 /* PROPS */, ["onClick"]),
                          _createVNode(_component_q_btn, {
                            flat: "",
                            dense: "",
                            size: "sm",
                            icon: "post_add",
                            color: "positive",
                            onClick: _withModifiers($event => (_ctx.showEntryDialog(props.row, 'charge')), ["stop"])
                          }, {
                            default: _withCtx(() => [
                              _createVNode(_component_q_tooltip, null, {
                                default: _withCtx(() => [
                                  _createTextVNode("Add charge")
                                ]),
                                _: 1 /* STABLE */
                              })
                            ]),
                            _: 1 /* STABLE */
                          }, 8 /* PROPS */, ["onClick"]),
                          _createVNode(_component_q_btn, {
                            flat: "",
                            dense: "",
                            size: "sm",
                            icon: "payments",
                            color: "orange",
                            onClick: _withModifiers($event => (_ctx.showSettlementDialog(props.row)), ["stop"])
                          }, {
                            default: _withCtx(() => [
                              _createVNode(_component_q_tooltip, null, {
                                default: _withCtx(() => [
                                  _createTextVNode("Settle tab")
                                ]),
                                _: 1 /* STABLE */
                              })
                            ]),
                            _: 1 /* STABLE */
                          }, 8 /* PROPS */, ["onClick"])
                        ]),
                        _: 2 /* DYNAMIC */
                      }, 1024 /* DYNAMIC_SLOTS */),
                      (_openBlock(true), _createElementBlock(_Fragment, null, _renderList(props.cols, (col) => {
                        return (_openBlock(), _createBlock(_component_q_td, {
                          key: col.name,
                          props: props,
                          textContent: _toDisplayString(col.value)
                        }, null, 8 /* PROPS */, ["props", "textContent"]))
                      }), 128 /* KEYED_FRAGMENT */))
                    ]),
                    _: 2 /* DYNAMIC */
                  }, 1032 /* PROPS, DYNAMIC_SLOTS */, ["props"]),
                  (props.expand)
                    ? (_openBlock(), _createBlock(_component_q_tr, {
                        key: 0,
                        props: props
                      }, {
                        default: _withCtx(() => [
                          _createVNode(_component_q_td, { colspan: "100%" }, {
                            default: _withCtx(() => [
                              _createElementVNode("div", { class: "q-pa-md" }, [
                                _createVNode(_component_q_table, {
                                  flat: "",
                                  dense: "",
                                  title: 'Entries for ' + (props.row.name || props.row.id),
                                  rows: _ctx.tabDetails[props.row.id]?.entries || [],
                                  columns: _ctx.entriesTable.columns,
                                  "row-key": "id",
                                  pagination:
                        _ctx.tabDetails[props.row.id].entriesPagination
                      ,
                                  "onUpdate:pagination": $event => ((
                        _ctx.tabDetails[props.row.id].entriesPagination
                      ) = $event),
                                  loading: _ctx.tabDetails[props.row.id]?.entriesLoading,
                                  onRequest: $event => (_ctx.requestTabEntries(props.row.id, $event))
                                }, null, 8 /* PROPS */, ["title", "rows", "columns", "pagination", "onUpdate:pagination", "loading", "onRequest"])
                              ])
                            ]),
                            _: 2 /* DYNAMIC */
                          }, 1024 /* DYNAMIC_SLOTS */)
                        ]),
                        _: 2 /* DYNAMIC */
                      }, 1032 /* PROPS, DYNAMIC_SLOTS */, ["props"]))
                    : _createCommentVNode("v-if", true)
                ]),
                _: 1 /* STABLE */
              }, 8 /* PROPS */, ["rows", "columns", "pagination", "onUpdate:pagination", "loading", "onRequest"])
            ]),
            _: 1 /* STABLE */
          })
        ]),
        _: 1 /* STABLE */
      })
    ]),
    _createElementVNode("div", { class: "col-12 col-lg-3" }, [
      _createVNode(_component_q_card, null, {
        default: _withCtx(() => [
          _createVNode(_component_q_card_section, null, {
            default: _withCtx(() => [
              _createElementVNode("h6", { class: "text-subtitle1 q-my-none" }, "LNbits Tabs Extension")
            ]),
            _: 1 /* STABLE */
          }),
          _createVNode(_component_q_separator),
          _createVNode(_component_q_card_section, null, {
            default: _withCtx(() => [
              _createElementVNode("p", null, "Some more info about Tabs."),
              _createElementVNode("small", null, [
                _createTextVNode("Created by "),
                _createElementVNode("a", {
                  class: "text-secondary",
                  href: "https://github.com/lnbits",
                  onClick: _withModifiers($event => (_ctx.openLink('https://github.com/lnbits')), ["prevent"])
                }, "LNbits extension builder", 8 /* PROPS */, ["onClick"]),
                _createTextVNode(".")
              ])
            ]),
            _: 1 /* STABLE */
          }),
          _createVNode(_component_q_card_section, { class: "q-pt-none" }, {
            default: _withCtx(() => [
              _createVNode(_component_q_expansion_item, {
                group: "extras",
                icon: "swap_vertical_circle",
                label: "API info",
                "content-inset-level": 0.5
              }, {
                default: _withCtx(() => [
                  _createVNode(_component_q_btn, {
                    flat: "",
                    label: "Swagger API",
                    onClick: $event => (_ctx.openLink('/docs#/Open%20Tabs'))
                  }, null, 8 /* PROPS */, ["onClick"])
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
      modelValue: _ctx.tabDialog.show,
      "onUpdate:modelValue": $event => ((_ctx.tabDialog.show) = $event),
      position: "top"
    }, {
      default: _withCtx(() => [
        (_ctx.tabDialog.show)
          ? (_openBlock(), _createBlock(_component_q_card, {
              key: 0,
              class: "q-pa-lg q-pt-xl lnbits__dialog-card q-gutter-md"
            }, {
              default: _withCtx(() => [
                _createElementVNode("div", {
                  class: "text-h5",
                  textContent: _toDisplayString(_ctx.tabDialog.data.id ? 'Edit Tab' : 'New Tab')
                }, null, 8 /* PROPS */, ["textContent"]),
                _createVNode(_component_q_select, {
                  filled: "",
                  dense: "",
                  "emit-value": "",
                  modelValue: _ctx.tabDialog.data.wallet,
                  "onUpdate:modelValue": $event => ((_ctx.tabDialog.data.wallet) = $event),
                  options: _ctx.wallets,
                  label: "Wallet *",
                  disable: Boolean(_ctx.tabDialog.data.id)
                }, null, 8 /* PROPS */, ["modelValue", "onUpdate:modelValue", "options", "disable"]),
                _createVNode(_component_q_input, {
                  filled: "",
                  dense: "",
                  modelValue: _ctx.tabDialog.data.name,
                  "onUpdate:modelValue": $event => ((_ctx.tabDialog.data.name) = $event),
                  modelModifiers: { trim: true },
                  label: "Name *"
                }, null, 8 /* PROPS */, ["modelValue", "onUpdate:modelValue"]),
                _createVNode(_component_q_input, {
                  filled: "",
                  dense: "",
                  modelValue: _ctx.tabDialog.data.customer_name,
                  "onUpdate:modelValue": $event => ((_ctx.tabDialog.data.customer_name) = $event),
                  modelModifiers: { trim: true },
                  label: "Customer"
                }, null, 8 /* PROPS */, ["modelValue", "onUpdate:modelValue"]),
                _createVNode(_component_q_input, {
                  filled: "",
                  dense: "",
                  modelValue: _ctx.tabDialog.data.reference,
                  "onUpdate:modelValue": $event => ((_ctx.tabDialog.data.reference) = $event),
                  modelModifiers: { trim: true },
                  label: "Reference"
                }, null, 8 /* PROPS */, ["modelValue", "onUpdate:modelValue"]),
                _createVNode(_component_q_select, {
                  filled: "",
                  dense: "",
                  modelValue: _ctx.tabDialog.data.currency,
                  "onUpdate:modelValue": $event => ((_ctx.tabDialog.data.currency) = $event),
                  label: "Currency *",
                  options: _ctx.currencies
                }, null, 8 /* PROPS */, ["modelValue", "onUpdate:modelValue", "options"]),
                _createVNode(_component_q_select, {
                  filled: "",
                  dense: "",
                  "emit-value": "",
                  "map-options": "",
                  modelValue: _ctx.tabDialog.data.limit_type,
                  "onUpdate:modelValue": $event => ((_ctx.tabDialog.data.limit_type) = $event),
                  options: _ctx.limitTypeOptions,
                  label: "Limit Type"
                }, null, 8 /* PROPS */, ["modelValue", "onUpdate:modelValue", "options"]),
                (_ctx.tabDialog.data.limit_type === 'hard')
                  ? (_openBlock(), _createBlock(_component_q_input, {
                      key: 0,
                      filled: "",
                      dense: "",
                      modelValue: _ctx.tabDialog.data.limit_amount,
                      "onUpdate:modelValue": $event => ((_ctx.tabDialog.data.limit_amount) = $event),
                      modelModifiers: { number: true },
                      type: "number",
                      label: 'Limit (' + _ctx.tabDialog.data.currency + ') *',
                      step: _ctx.amountStep(_ctx.tabDialog.data.currency),
                      mask: _ctx.amountMask(_ctx.tabDialog.data.currency),
                      "fill-mask": "0",
                      "reverse-fill-mask": ""
                    }, null, 8 /* PROPS */, ["modelValue", "onUpdate:modelValue", "label", "step", "mask"]))
                  : _createCommentVNode("v-if", true),
                _createElementVNode("div", { class: "row justify-end q-gutter-sm" }, [
                  _withDirectives((_openBlock(), _createBlock(_component_q_btn, { flat: "" }, {
                    default: _withCtx(() => [
                      _createTextVNode("Cancel")
                    ]),
                    _: 1 /* STABLE */
                  })), [
                    [_directive_close_popup]
                  ]),
                  _createVNode(_component_q_btn, {
                    unelevated: "",
                    color: "primary",
                    onClick: _ctx.saveTab
                  }, {
                    default: _withCtx(() => [
                      _createTextVNode("Save")
                    ]),
                    _: 1 /* STABLE */
                  }, 8 /* PROPS */, ["onClick"])
                ])
              ]),
              _: 1 /* STABLE */
            }))
          : _createCommentVNode("v-if", true)
      ]),
      _: 1 /* STABLE */
    }, 8 /* PROPS */, ["modelValue", "onUpdate:modelValue"]),
    _createVNode(_component_q_dialog, {
      modelValue: _ctx.entryDialog.show,
      "onUpdate:modelValue": $event => ((_ctx.entryDialog.show) = $event),
      position: "top"
    }, {
      default: _withCtx(() => [
        (_ctx.entryDialog.show)
          ? (_openBlock(), _createBlock(_component_q_card, {
              key: 0,
              class: "q-pa-lg q-pt-xl lnbits__dialog-card q-gutter-md"
            }, {
              default: _withCtx(() => [
                _createElementVNode("div", {
                  class: "text-h5",
                  textContent: _toDisplayString(_ctx.entryDialog.title)
                }, null, 8 /* PROPS */, ["textContent"]),
                _createVNode(_component_q_select, {
                  filled: "",
                  dense: "",
                  "emit-value": "",
                  "map-options": "",
                  modelValue: _ctx.entryDialog.data.entry_type,
                  "onUpdate:modelValue": $event => ((_ctx.entryDialog.data.entry_type) = $event),
                  options: _ctx.entryTypeOptions,
                  label: "Entry Type"
                }, null, 8 /* PROPS */, ["modelValue", "onUpdate:modelValue", "options"]),
                (_ctx.entryDialog.data.entry_type !== 'note')
                  ? (_openBlock(), _createBlock(_component_q_input, {
                      key: 0,
                      filled: "",
                      dense: "",
                      modelValue: _ctx.entryDialog.data.amount,
                      "onUpdate:modelValue": $event => ((_ctx.entryDialog.data.amount) = $event),
                      modelModifiers: { number: true },
                      type: "number",
                      label: 'Amount (' + _ctx.entryDialog.currency + ') *',
                      step: _ctx.amountStep(_ctx.entryDialog.currency),
                      mask: _ctx.amountMask(_ctx.entryDialog.currency),
                      "fill-mask": "0",
                      "reverse-fill-mask": ""
                    }, null, 8 /* PROPS */, ["modelValue", "onUpdate:modelValue", "label", "step", "mask"]))
                  : _createCommentVNode("v-if", true),
                _createVNode(_component_q_input, {
                  filled: "",
                  dense: "",
                  modelValue: _ctx.entryDialog.data.description,
                  "onUpdate:modelValue": $event => ((_ctx.entryDialog.data.description) = $event),
                  modelModifiers: { trim: true },
                  label: "Description"
                }, null, 8 /* PROPS */, ["modelValue", "onUpdate:modelValue"]),
                _createVNode(_component_q_input, {
                  filled: "",
                  dense: "",
                  modelValue: _ctx.entryDialog.data.source,
                  "onUpdate:modelValue": $event => ((_ctx.entryDialog.data.source) = $event),
                  modelModifiers: { trim: true },
                  label: "Source"
                }, null, 8 /* PROPS */, ["modelValue", "onUpdate:modelValue"]),
                _createVNode(_component_q_input, {
                  filled: "",
                  dense: "",
                  modelValue: _ctx.entryDialog.data.source_id,
                  "onUpdate:modelValue": $event => ((_ctx.entryDialog.data.source_id) = $event),
                  modelModifiers: { trim: true },
                  label: "Source ID"
                }, null, 8 /* PROPS */, ["modelValue", "onUpdate:modelValue"]),
                _createVNode(_component_q_input, {
                  filled: "",
                  dense: "",
                  modelValue: _ctx.entryDialog.data.idempotency_key,
                  "onUpdate:modelValue": $event => ((_ctx.entryDialog.data.idempotency_key) = $event),
                  modelModifiers: { trim: true },
                  label: "Idempotency Key"
                }, null, 8 /* PROPS */, ["modelValue", "onUpdate:modelValue"]),
                _createElementVNode("div", { class: "row justify-end q-gutter-sm" }, [
                  _withDirectives((_openBlock(), _createBlock(_component_q_btn, { flat: "" }, {
                    default: _withCtx(() => [
                      _createTextVNode("Cancel")
                    ]),
                    _: 1 /* STABLE */
                  })), [
                    [_directive_close_popup]
                  ]),
                  _createVNode(_component_q_btn, {
                    unelevated: "",
                    color: "primary",
                    onClick: _ctx.saveEntry
                  }, {
                    default: _withCtx(() => [
                      _createTextVNode("Save Entry")
                    ]),
                    _: 1 /* STABLE */
                  }, 8 /* PROPS */, ["onClick"])
                ])
              ]),
              _: 1 /* STABLE */
            }))
          : _createCommentVNode("v-if", true)
      ]),
      _: 1 /* STABLE */
    }, 8 /* PROPS */, ["modelValue", "onUpdate:modelValue"]),
    _createVNode(_component_q_dialog, {
      modelValue: _ctx.settlementDialog.show,
      "onUpdate:modelValue": $event => ((_ctx.settlementDialog.show) = $event),
      position: "top"
    }, {
      default: _withCtx(() => [
        (_ctx.settlementDialog.show)
          ? (_openBlock(), _createBlock(_component_q_card, {
              key: 0,
              class: "q-pa-lg q-pt-xl lnbits__dialog-card q-gutter-md"
            }, {
              default: _withCtx(() => [
                _createElementVNode("div", { class: "text-h5" }, "Settle Tab"),
                _createVNode(_component_q_banner, {
                  dense: "",
                  rounded: ""
                }, {
                  default: _withCtx(() => [
                    _createTextVNode(" Current balance: "),
                    _createElementVNode("span", {
                      class: "text-weight-medium",
                      textContent: _toDisplayString(
              _ctx.formatAmount(_ctx.settlementDialog.balance, _ctx.settlementDialog.currency)
            )
                    }, null, 8 /* PROPS */, ["textContent"])
                  ]),
                  _: 1 /* STABLE */
                }),
                _createVNode(_component_q_select, {
                  filled: "",
                  dense: "",
                  "emit-value": "",
                  "map-options": "",
                  modelValue: _ctx.settlementDialog.data.method,
                  "onUpdate:modelValue": $event => ((_ctx.settlementDialog.data.method) = $event),
                  options: _ctx.settlementMethodOptions,
                  label: "Method"
                }, null, 8 /* PROPS */, ["modelValue", "onUpdate:modelValue", "options"]),
                _createVNode(_component_q_input, {
                  filled: "",
                  dense: "",
                  modelValue: _ctx.settlementDialog.data.amount,
                  "onUpdate:modelValue": $event => ((_ctx.settlementDialog.data.amount) = $event),
                  modelModifiers: { number: true },
                  type: "number",
                  label: 'Amount (' + _ctx.settlementDialog.currency + ')',
                  step: _ctx.amountStep(_ctx.settlementDialog.currency),
                  mask: _ctx.amountMask(_ctx.settlementDialog.currency),
                  "fill-mask": "0",
                  "reverse-fill-mask": ""
                }, null, 8 /* PROPS */, ["modelValue", "onUpdate:modelValue", "label", "step", "mask"]),
                _createVNode(_component_q_input, {
                  filled: "",
                  dense: "",
                  modelValue: _ctx.settlementDialog.data.reference,
                  "onUpdate:modelValue": $event => ((_ctx.settlementDialog.data.reference) = $event),
                  modelModifiers: { trim: true },
                  label: "Reference"
                }, null, 8 /* PROPS */, ["modelValue", "onUpdate:modelValue"]),
                _createVNode(_component_q_input, {
                  filled: "",
                  dense: "",
                  modelValue: _ctx.settlementDialog.data.description,
                  "onUpdate:modelValue": $event => ((_ctx.settlementDialog.data.description) = $event),
                  modelModifiers: { trim: true },
                  label: "Description"
                }, null, 8 /* PROPS */, ["modelValue", "onUpdate:modelValue"]),
                _createVNode(_component_q_input, {
                  filled: "",
                  dense: "",
                  modelValue: _ctx.settlementDialog.data.idempotency_key,
                  "onUpdate:modelValue": $event => ((_ctx.settlementDialog.data.idempotency_key) = $event),
                  modelModifiers: { trim: true },
                  label: "Idempotency Key"
                }, null, 8 /* PROPS */, ["modelValue", "onUpdate:modelValue"]),
                _createElementVNode("div", { class: "row justify-end q-gutter-sm" }, [
                  _withDirectives((_openBlock(), _createBlock(_component_q_btn, { flat: "" }, {
                    default: _withCtx(() => [
                      _createTextVNode("Cancel")
                    ]),
                    _: 1 /* STABLE */
                  })), [
                    [_directive_close_popup]
                  ]),
                  _createVNode(_component_q_btn, {
                    unelevated: "",
                    color: "primary",
                    onClick: _ctx.saveSettlement
                  }, {
                    default: _withCtx(() => [
                      _createTextVNode("Create Settlement")
                    ]),
                    _: 1 /* STABLE */
                  }, 8 /* PROPS */, ["onClick"])
                ])
              ]),
              _: 1 /* STABLE */
            }))
          : _createCommentVNode("v-if", true)
      ]),
      _: 1 /* STABLE */
    }, 8 /* PROPS */, ["modelValue", "onUpdate:modelValue"])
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
      tabsList: [],
      wallets: [],
      tabDetails: {},
      currencies: ['sats'],
      filters: {
        status: null
      },
      statusOptions: [
        {label: 'Open', value: 'open'},
        {label: 'Suspended', value: 'suspended'},
        {label: 'Closed', value: 'closed'}
      ],
      limitTypeOptions: [
        {label: 'No Limit', value: 'none'},
        {label: 'Hard Limit', value: 'hard'}
      ],
      entryTypeOptions: [
        {label: 'Charge', value: 'charge'},
        {label: 'Credit', value: 'credit'},
        {label: 'Adjustment', value: 'adjustment'},
        {label: 'Note', value: 'note'}
      ],
      settlementMethodOptions: [
        {label: 'Lightning', value: 'lightning'},
        {label: 'Cash', value: 'cash'},
        {label: 'Card', value: 'card'},
        {label: 'Bank Transfer', value: 'bank_transfer'},
        {label: 'Other', value: 'other'},
        {label: 'Writeoff', value: 'writeoff'}
      ],
      entriesTable: {
        search: '',
        columns: [
          {
            name: 'description',
            align: 'left',
            label: 'Description',
            field: 'description',
            sortable: false
          },
          {
            name: 'amount',
            align: 'left',
            label: 'Amount',
            field: row =>
              this.formatEntryAmount(
                row,
                this.tabDetails[row.tab_id]?.currency || 'sats'
              ),
            sortable: true
          },
          {
            name: 'entry_type',
            align: 'left',
            label: 'Type',
            field: 'entry_type',
            sortable: true
          },
          {
            name: 'source',
            align: 'left',
            label: 'Source',
            field: row =>
              `${row.source}${row.source_id ? ` (${row.source_id})` : ''}`,
            sortable: false
          },
          {
            name: 'created_at',
            align: 'left',
            label: 'Created',
            field: 'created_at',
            sortable: true,
            format: val => (val ? relativeTime(val) : '-')
          }
        ],
        pagination: {
          sortBy: 'created_at',
          rowsPerPage: 10,
          page: 1,
          descending: true,
          rowsNumber: 0
        }
      },
      tabsTable: {
        search: '',
        loading: false,
        columns: [
          {
            name: 'name',
            align: 'left',
            label: 'Name',
            field: 'name',
            sortable: true
          },
          {
            name: 'customer',
            align: 'left',
            label: 'Customer',
            field: row => row.customer_name || '',
            sortable: false
          },
          {
            name: 'reference',
            align: 'left',
            label: 'Reference',
            field: row => row.reference || '',
            sortable: false
          },
          {
            name: 'status',
            align: 'left',
            label: 'Status',
            field: 'status',
            sortable: true
          },
          {
            name: 'currency',
            align: 'left',
            label: 'Currency',
            field: 'currency',
            sortable: true
          },
          {
            name: 'balance',
            align: 'left',
            label: 'Balance',
            field: row => this.formatAmount(row.balance, row.currency),
            sortable: true
          },
          {
            name: 'updated_at',
            align: 'left',
            label: 'Updated',
            field: 'updated_at',
            sortable: true,
            format: val => (val ? relativeTime(val) : '-')
          }
        ],
        pagination: {
          sortBy: 'updated_at',
          rowsPerPage: 10,
          page: 1,
          descending: true,
          rowsNumber: 0
        }
      },
      tabDialog: {
        show: false,
        data: {}
      },
      entryDialog: {
        show: false,
        tabId: null,
        currency: 'sats',
        title: 'New Entry',
        data: {}
      },
      settlementDialog: {
        show: false,
        tabId: null,
        currency: 'sats',
        balance: 0,
        data: {}
      }
    }
  },
  watch: {
    'tabsTable.search'() {
      this.getTabs()
    },
    'filters.status'() {
      this.getTabs()
    }
  },
  methods: {
    openLink,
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
    mapTab(tab) {
      const currency = tab?.currency || 'sats'
      return {
        ...tab,
        currency,
        balance: this.normalizeAmount(currency, tab?.balance) ?? 0,
        limit_amount: this.normalizeAmount(currency, tab?.limit_amount)
      }
    },
    mapEntries(entries, currency) {
      return (entries || []).map(entry => ({
        ...entry,
        amount:
          entry?.amount === null || entry?.amount === undefined
            ? null
            : this.normalizeAmount(currency, entry.amount)
      }))
    },
    mapSettlements(settlements, currency) {
      return (settlements || []).map(settlement => ({
        ...settlement,
        amount: this.normalizeAmount(currency, settlement?.amount) ?? 0
      }))
    },
    ensureTabDetails(tabId) {
      const selectedTab = this.tabsList.find(tab => tab.id === tabId)
      if (!this.tabDetails[tabId]) {
        this.tabDetails[tabId] = {
          entries: [],
          entriesLoading: false,
          entriesPagination: {...this.entriesTable.pagination},
          settlements: [],
          currency: selectedTab?.currency || 'sats'
        }
      } else if (selectedTab?.currency) {
        this.tabDetails[tabId].currency = selectedTab.currency
      }
      return this.tabDetails[tabId]
    },
    async toggleTabExpansion(props) {
      props.expand = !props.expand
      if (props.expand) {
        await this.loadTabEntries(props.row.id)
      }
    },
    emptyTabForm() {
      return {
        wallet: this.wallets?.[0]?.value || null,
        name: '',
        customer_name: '',
        reference: '',
        currency: 'sats',
        limit_type: 'none',
        limit_amount: null
      }
    },
    emptyEntryForm(entryType = 'charge') {
      return {
        entry_type: entryType,
        amount: null,
        description: '',
        source: '',
        source_id: '',
        idempotency_key: crypto.randomUUID()
      }
    },
    emptySettlementForm(balance = 0) {
      return {
        method: 'cash',
        amount: balance || null,
        reference: '',
        description: '',
        idempotency_key: crypto.randomUUID()
      }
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
    statusColor(status) {
      if (status === 'open') return 'positive'
      if (status === 'suspended') return 'warning'
      if (status === 'closed') return 'grey'
      return 'primary'
    },
    formatAmount(amount, currency) {
      if (this.isSatsCurrency(currency)) {
        return `${Number(amount || 0).toLocaleString()} sats`
      }
      return formatCurrency(amount || 0, currency)
    },
    formatEntryAmount(entry, currency) {
      if (entry.entry_type === 'note') return 'No amount'
      const sign =
        entry.entry_type === 'charge'
          ? '+'
          : entry.entry_type === 'adjustment' && (entry.amount || 0) > 0
            ? '+'
            : ''
      return `${sign}${this.formatAmount(entry.amount || 0, currency)}`
    },
    async getTabs(props) {
      try {
        this.tabsTable.loading = true
        let params = filters(this.tabsTable, props)
        if (this.filters.status) {
          params += `${params ? '&' : ''}status=${encodeURIComponent(this.filters.status)}`
        }
        params += `${params ? '&' : ''}`
        const {data} = await request('GET', `/tabs/paginated?${params}`)
        this.tabsList = (data.data || []).map(tab => this.mapTab(tab))
        this.tabsTable.pagination.rowsNumber = data.total || 0
      } catch (error) {
        notify(error)
      } finally {
        this.tabsTable.loading = false
      }
    },
    async loadTabEntries(tabId, options = {}) {
      const {force = false, props = null} = options
      const details = this.ensureTabDetails(tabId)
      if (details.entries.length && !force && !props) return

      try {
        details.entriesLoading = true
        const table = {
          search: this.entriesTable.search,
          pagination: details.entriesPagination
        }
        const params = filters(table, props)
        const {data} = await request(
          'GET',
          `/tabs/${tabId}/entries/paginated?${params}&include_metadata=false`
        )
        details.entries = this.mapEntries(data.data, details.currency)
        details.entriesPagination = table.pagination
        details.entriesPagination.rowsNumber = data.total || 0
      } catch (error) {
        notify(error)
      } finally {
        details.entriesLoading = false
      }
    },
    async requestTabEntries(tabId, props) {
      await this.loadTabEntries(tabId, {props})
    },
    async loadTabSettlements(tabId, force = false) {
      const details = this.ensureTabDetails(tabId)
      if (details.settlements.length && !force) return

      try {
        const {data} = await request(
          'GET',
          `/tabs/${tabId}/settlements?limit=10&include_metadata=false`
        )
        details.settlements = this.mapSettlements(data, details.currency)
      } catch (error) {
        notify(error)
      }
    },
    showCreateTabDialog() {
      this.tabDialog.data = this.emptyTabForm()
      this.tabDialog.show = true
    },
    showEditTabDialog(tab) {
      this.tabDialog.data = {
        id: tab.id,
        wallet: tab.wallet,
        name: tab.name,
        customer_name: tab.customer_name,
        reference: tab.reference,
        currency: tab.currency || 'sats',
        limit_type: tab.limit_type || 'none',
        limit_amount: tab.limit_amount
      }
      this.tabDialog.show = true
    },
    async saveTab() {
      try {
        const data = {...this.tabDialog.data}
        data.limit_amount =
          data.limit_type === 'hard'
            ? this.normalizeAmount(data.currency, data.limit_amount)
            : null
        const method = data.id ? 'PUT' : 'POST'
        const suffix = data.id ? `/${data.id}` : ''
        await request(method, `/tabs${suffix}`, null, data)
        this.tabDialog.show = false
        await this.getTabs()
      } catch (error) {
        notify(error)
      }
    },
    showEntryDialog(tab, entryType) {
      this.entryDialog.tabId = tab.id
      this.entryDialog.currency = tab.currency || 'sats'
      this.entryDialog.title = `Add ${entryType}`
      this.entryDialog.data = this.emptyEntryForm(entryType)
      this.entryDialog.show = true
    },
    async saveEntry() {
      try {
        const payload = {
          ...this.entryDialog.data,
          amount:
            this.entryDialog.data.entry_type === 'note'
              ? null
              : this.normalizeAmount(
                  this.entryDialog.currency,
                  this.entryDialog.data.amount
                )
        }
        await request(
          'POST',
          `/tabs/${this.entryDialog.tabId}/entries`,
          null,
          payload
        )
        this.entryDialog.show = false
        await this.getTabs()
        await this.loadTabEntries(this.entryDialog.tabId, {force: true})
      } catch (error) {
        notify(error)
      }
    },
    showSettlementDialog(tab) {
      const mappedTab = this.mapTab(tab)
      this.settlementDialog.tabId = tab.id
      this.settlementDialog.currency = mappedTab.currency
      this.settlementDialog.balance = mappedTab.balance || 0
      this.settlementDialog.data = this.emptySettlementForm(
        mappedTab.balance || 0
      )
      this.settlementDialog.show = true
    },
    async saveSettlement() {
      try {
        const payload = {
          ...this.settlementDialog.data,
          amount: this.normalizeAmount(
            this.settlementDialog.currency,
            this.settlementDialog.data.amount
          )
        }
        const {data} = await request(
          'POST',
          `/tabs/${this.settlementDialog.tabId}/settlements`,
          null,
          payload
        )
        this.settlementDialog.show = false
        if (data.payment_request) {
          Quasar.Notify.create({
            type: 'info',
            message:
              'Lightning invoice created. Open the public page to complete payment.'
          })
        } else {
          Quasar.Notify.create({
            type: 'positive',
            message: 'Settlement recorded.'
          })
        }
        await this.getTabs()
        await Promise.all([
          this.loadTabEntries(this.settlementDialog.tabId, {force: true}),
          this.loadTabSettlements(this.settlementDialog.tabId, true)
        ])
      } catch (error) {
        notify(error)
      }
    },
    async changeStatus(tab, status) {
      try {
        await request('POST', `/tabs/${tab.id}/status`, null, {status})
        await this.getTabs()
      } catch (error) {
        notify(error)
      }
    },
    async archiveTab(tab) {
      await confirmDialog('Archive this tab?').onOk(async () => {
        try {
          await request('POST', `/tabs/${tab.id}/archive`)
          await this.getTabs()
        } catch (error) {
          notify(error)
        }
      })
    },
    async exportTabsCSV() {
      await exportCSV(
        this.tabsTable.columns,
        this.tabsList,
        `tabs_${new Date().toISOString().slice(0, 10)}.csv`
      )
    }
  },
  async created() {
    try {
      const options = await bridge.call('/options')
      this.wallets = options.wallets
      this.currencies = ['sats', ...options.currencies]
      await this.getTabs()
    } catch (error) {
      notify(error)
    }
  }
}

const app=Vue.createApp(page)
app.use(Quasar)
if (window.QrcodeVue)app.component('invoice-qr',window.QrcodeVue.default)
app.mount('#opentabs')
bridge.followTheme().catch(notify)
})()
