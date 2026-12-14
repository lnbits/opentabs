const {readFileSync, writeFileSync} = require('node:fs')
const {compile} = require('@vue/compiler-dom')
const read = name => readFileSync('dev/' + name, 'utf8')
for (const name of ['app', 'public']) {
  const {code} = compile(read(name + '.vue'), {
    mode: 'function',
    prefixIdentifiers: true,
    delimiters: name === 'public' ? ['{{', '}}'] : ['${', '}']
  })
  writeFileSync(
    'static/' + name + '.js',
    `// Generated from dev/${name}.vue and dev/${name}.js
;(() => {
  const render = (() => {
${code.replace(/[ \t]+$/gm, '')}
  })()
${read('shared.js')}
${read(name + '.js')}
const app=Vue.createApp(page)
app.use(Quasar)
if (window.QrcodeVue)app.component('invoice-qr',window.QrcodeVue.default)
app.mount('#opentabs')
bridge.followTheme().catch(notify)
})()
`
  )
}
