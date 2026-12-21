import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')

// ---- Browser half -------------------------------------------------------
let definition
const fakeWindow = {
  __ModuleLoader__: {
    load(value) { definition = value },
  },
}
const storage = new Map()
fakeWindow.localStorage = {
  getItem(key) { return storage.has(key) ? storage.get(key) : null },
  setItem(key, value) { storage.set(key, String(value)) },
  removeItem(key) { storage.delete(key) },
}
const browserSource = readFileSync(join(root, 'client.js'), 'utf8')
new Function('window', browserSource)(fakeWindow)

assert.equal(definition.id, 'dsh-locale-zh-hant')
const plugin = definition.factory(() => ({}))
assert.deepEqual(plugin.inject, ['locale'])

const sourceDictionary = {
  settings: '设置',
  session: '会话',
  permissions: '权限',
  plugin: '插件',
  terminal: '终端',
  saved: '保存设置',
  untouched: 'DeepSeek Harness',
}

const dictionaries = new Map([
  ['sample', new Map([['zh', sourceDictionary], ['en', { settings: 'Settings' }]])],
])
const registered = new Map()
const subscribers = new Set()
const addedLanguages = new Map()
const disposedNamespaces = []
let activeLocale = 'zh'

const locale = {
  dicts: dictionaries,
  getLocale() { return { active: activeLocale, locales: [] } },
  setLocale(id) {
    if (id !== 'zh-Hant' && id !== 'zh') throw new Error('unknown locale')
    activeLocale = id
    for (const fn of [...subscribers]) fn()
  },
  subscribe(fn) {
    subscribers.add(fn)
    return () => subscribers.delete(fn)
  },
  addLanguage(input) {
    if (addedLanguages.has(input.id)) throw new Error('duplicate language')
    addedLanguages.set(input.id, input)
    return () => addedLanguages.delete(input.id)
  },
  register(namespace, localeId, dictionary) {
    const forNamespace = registered.get(namespace) ?? new Map()
    if (forNamespace.has(localeId)) throw new Error('duplicate locale')
    forNamespace.set(localeId, dictionary)
    registered.set(namespace, forNamespace)
    for (const fn of [...subscribers]) fn()
    return () => {
      if (forNamespace.get(localeId) === dictionary) forNamespace.delete(localeId)
      disposedNamespaces.push(namespace)
    }
  },
}

const effects = []
plugin.apply({
  locale,
  effect(run) {
    const dispose = run()
    if (typeof dispose === 'function') effects.push(dispose)
  },
})

assert.deepEqual(addedLanguages.get('zh-Hant'), {
  id: 'zh-Hant',
  label: '繁體中文',
  fallback: 'zh',
})
assert.equal(registered.get('sample').get('zh-Hant').settings, '設定')
assert.equal(registered.get('sample').get('zh-Hant').session, '對話')
assert.equal(registered.get('sample').get('zh-Hant').permissions, '權限')
assert.equal(registered.get('sample').get('zh-Hant').plugin, '外掛')
assert.equal(registered.get('sample').get('zh-Hant').terminal, '終端機')
assert.equal(registered.get('sample').get('zh-Hant').saved, '儲存設定')
assert.equal(registered.get('sample').get('zh-Hant').untouched, 'DeepSeek Harness')
assert.equal(sourceDictionary.settings, '设置', 'source dictionary must stay untouched')

// A namespace added later is picked up through the locale notification.
dictionaries.set('later', new Map([['zh', { menu: '菜单' }]]))
for (const fn of [...subscribers]) fn()
assert.equal(registered.get('later').get('zh-Hant').menu, '選單')

// A namespace replaced by its owner is converted again.
dictionaries.set('later', new Map([['zh', { menu: '菜单', added: '创建' }]]))
for (const fn of [...subscribers]) fn()
assert.equal(registered.get('later').get('zh-Hant').added, '建立')

// Disposal must remove our language, dictionaries and subscriptions.
for (const dispose of effects) dispose()
assert.equal(addedLanguages.size, 0)
assert.equal(registered.get('sample').size, 0)
assert.equal(registered.get('later').size, 0)
assert.equal(subscribers.size, 0)
assert.ok(disposedNamespaces.includes('sample'))

// A saved preference (including the legacy key) brings the locale back after
// a reload and migrates the storage key. No DOM is touched in this assertion.
storage.set('dsh-multi-lang-ui.preference', 'zh-TW')
globalThis.document = { body: null }
const effects2 = []
plugin.apply({
  locale,
  effect(run) {
    const dispose = run()
    if (typeof dispose === 'function') effects2.push(dispose)
  },
})
assert.equal(activeLocale, 'zh-Hant')
assert.equal(storage.get('dsh-locale-zh-hant.preference'), 'zh-Hant')
assert.equal(storage.has('dsh-multi-lang-ui.preference'), false)
assert.equal(registered.get('sample').get('zh-Hant').settings, '設定')
for (const dispose of effects2) dispose()

// v0.1.0 used zh-TW under our own storage key. Apply v0.1.1 over that state.
storage.set('dsh-locale-zh-hant.preference', 'zh-TW')
activeLocale = 'zh'
const effects3 = []
plugin.apply({
  locale,
  effect(run) {
    const dispose = run()
    if (typeof dispose === 'function') effects3.push(dispose)
  },
})
assert.equal(activeLocale, 'zh-Hant')
assert.equal(storage.get('dsh-locale-zh-hant.preference'), 'zh-Hant')
assert.equal(registered.get('sample').get('zh-Hant').settings, '設定')
for (const dispose of effects3) dispose()
delete globalThis.document

// ---- Host half ----------------------------------------------------------
const host = await import(pathToFileURL(join(root, 'index.js')).href)
let section
let sectionDisposeCalled = false
let effectsRun = 0
host.apply({
  systemPrompt: {
    getSectionOrder(name) {
      assert.equal(name, 'DEPLOYMENT_PERSONA_SUFFIX')
      return 10200
    },
    section(value) {
      section = value
      return () => { sectionDisposeCalled = true }
    },
  },
  effect(run) {
    effectsRun++
    return run()
  },
})
assert.equal(effectsRun, 1)
assert.equal(section.name, 'locale:zh-hant-reply-language')
assert.equal(section.order, 10201)
assert.equal(section.interpolate, false)
assert.match(section.text, /Traditional Chinese \(Taiwan usage\)/)
assert.match(section.text, /Keep code, commands, file paths/)
assert.equal(typeof section.text, 'string')

console.log('smoke: browser dictionaries, lifecycle and host prompt passed')
