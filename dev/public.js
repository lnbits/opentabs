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
