/*
 * Traditional Chinese (Taiwan) locale for DeepSeek Harness.
 *
 * The only generated part is the embedded data literal, injected by scripts/build-client.mjs.
 * The locale uses the public addLanguage/register API. Reading locale.dicts is
 * deliberate and read-only: it lets one pack cover DSH and other locale-aware
 * plugins installed later, without replacing or patching any of their methods.
 */
window.__ModuleLoader__.load({
  id: 'dsh-locale-zh-hant',
  factory() {
    const DATA = __S2T_DATA__
    const LOCALE = 'zh-Hant'
    // v0.1.0 and the old community pack used the region-qualified id below.
    const LEGACY_LOCALE = 'zh-TW'
    const LOCALE_LABEL = '繁體中文'
    const STORAGE_KEY = 'dsh-locale-zh-hant.preference'
    const LEGACY_STORAGE_KEY = 'dsh-multi-lang-ui.preference'
    const TEXT_SKIP_SELECTOR = 'input, textarea, select, [contenteditable], pre, code, script, style'
    const TRANSLATED_ATTRIBUTES = ['aria-label', 'aria-description', 'title', 'placeholder', 'alt']

    const pairs = new Map()
    let longestPair = 1
    for (const [from, to] of DATA.phrases) {
      pairs.set(from, to)
      if (from.length > longestPair) longestPair = from.length
    }
    for (const [from, to] of DATA.chars) {
      if (!pairs.has(from)) pairs.set(from, to)
    }

    const conversionCache = new Map()

    /** Convert Simplified Chinese UI text to Traditional Chinese (Taiwan wording). */
    function convert(input) {
      if (typeof input !== 'string' || input === '') return input
      const cached = conversionCache.get(input)
      if (cached !== undefined) return cached

      let out = ''
      let i = 0
      while (i < input.length) {
        let consumed = 0
        const limit = Math.min(longestPair, input.length - i)
        for (let length = limit; length >= 1; length -= 1) {
          const translated = pairs.get(input.slice(i, i + length))
          if (translated !== undefined) {
            out += translated
            i += length
            consumed = length
            break
          }
        }
        if (consumed === 0) {
          out += input[i]
          i += 1
        }
      }
      if (conversionCache.size < 20000) conversionCache.set(input, out)
      return out
    }

    return {
      inject: ['locale'],
      apply(ctx) {
        const locale = ctx.locale
        const disposers = new Set()
        const keep = (dispose) => {
          if (typeof dispose === 'function') disposers.add(dispose)
        }

        // Public Locale API: add one selectable language whose missing entries
        // fall back to DSH's Simplified Chinese dictionaries.
        keep(locale.addLanguage({ id: LOCALE, label: LOCALE_LABEL, fallback: 'zh' }))

        // ---- Locale dictionaries -----------------------------------------
        // Do not edit locale.dicts. Read a Simplified dictionary, convert its
        // strings, and register a second dictionary with the public API.
        const dictionaries = new Map()

        function forgetDictionary(namespace) {
          const record = dictionaries.get(namespace)
          if (record === undefined) return
          dictionaries.delete(namespace)
          if (typeof record.dispose === 'function') {
            try { record.dispose() } catch { /* stale registration */ }
          }
        }

        function syncDictionaries() {
          const all = locale.dicts
          if (!(all instanceof Map)) return

          for (const [namespace, byLocale] of all) {
            if (!(byLocale instanceof Map)) continue
            const source = byLocale.get('zh')
            const previous = dictionaries.get(namespace)

            if (source === undefined) {
              if (previous !== undefined) forgetDictionary(namespace)
              continue
            }
            if (previous !== undefined && previous.source === source) continue
            if (previous !== undefined) forgetDictionary(namespace)

            // Respect a zh-Hant dictionary supplied by another plugin.
            if (byLocale.has(LOCALE) || byLocale.has(LOCALE.toLowerCase())) {
              dictionaries.set(namespace, { source, dispose: null })
              continue
            }

            const translated = {}
            for (const [key, value] of Object.entries(source)) {
              translated[key] = typeof value === 'string' ? convert(value) : value
            }

            // Record first: register() publishes a snapshot synchronously, and
            // our own subscriber will run before it returns.
            const record = { source, dispose: null }
            dictionaries.set(namespace, record)
            try {
              record.dispose = locale.register(namespace, LOCALE, translated)
            } catch (error) {
              dictionaries.delete(namespace)
              console.warn('[dsh-locale-zh-hant] could not register dictionary for "' + namespace + '"', error)
            }
          }

          // Drop dictionaries whose source namespace was unregistered or replaced.
          for (const [namespace, record] of [...dictionaries]) {
            const byLocale = all.get(namespace)
            if (byLocale === undefined || byLocale.get('zh') !== record.source) {
              forgetDictionary(namespace)
            }
          }
        }

        // ---- Display fallback for text outside the Locale API -----------
        // Some plugins (including the Claude-style skin) keep their own
        // Simplified copy outside locale.dicts. Convert rendered text nodes as
        // a fallback, but never edit the stored message or any source file.
        let observer = null
        let scanTimer = null
        let trackedText = new WeakMap()
        let trackedTextNodes = new Set()
        let ownTextWrites = new WeakSet()
        let observedRoots = new WeakSet()
        let trackedAttributes = new WeakMap()
        let trackedAttributeElements = new Set()

        function skippedByAncestor(node) {
          let element = node.parentElement
          while (element !== null) {
            if (element.matches && element.matches(TEXT_SKIP_SELECTOR)) return true
            element = element.parentElement
          }
          return false
        }

        function convertTextNode(node) {
          if (node.nodeType !== 3 || skippedByAncestor(node)) return
          if (ownTextWrites.has(node)) {
            ownTextWrites.delete(node)
            return
          }
          const before = node.nodeValue
          if (before === '') return
          const after = convert(before)
          if (after !== before) {
            trackedText.set(node, before)
            trackedTextNodes.add(node)
            ownTextWrites.add(node)
            node.nodeValue = after
          } else if (trackedTextNodes.has(node)) {
            // The application replaced our converted value with text that is
            // already Traditional (or non-Chinese); stop tracking that node.
            const source = trackedText.get(node)
            if (source === undefined || convert(source) !== before) {
              trackedTextNodes.delete(node)
              trackedText.delete(node)
            }
          }
        }

        function convertElementAttributes(element) {
          for (const name of TRANSLATED_ATTRIBUTES) {
            if (!element.hasAttribute(name)) continue
            const before = element.getAttribute(name)
            if (!before) continue
            const after = convert(before)
            let record = trackedAttributes.get(element)
            if (after !== before) {
              if (record === undefined) {
                record = new Map()
                trackedAttributes.set(element, record)
              }
              record.set(name, { source: before, translated: after })
              trackedAttributeElements.add(element)
              element.setAttribute(name, after)
            } else if (record !== undefined && record.has(name)) {
              // Keep a value written by the app; only discard a stale record.
              if (record.get(name).translated !== before) {
                record.delete(name)
                if (record.size === 0) trackedAttributes.delete(element)
              }
            }
          }
        }

        function scanRoot(root) {
          if (observer === null || root === null || root === undefined) return
          if (root.nodeType === 3) {
            convertTextNode(root)
            return
          }
          if (root.nodeType !== 1 && root.nodeType !== 11) return

          if (!observedRoots.has(root)) {
            observer.observe(root, {
              subtree: true,
              childList: true,
              characterData: true,
              attributes: true,
              attributeFilter: TRANSLATED_ATTRIBUTES,
            })
            observedRoots.add(root)
          }

          const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT)
          let node
          while ((node = walker.nextNode()) !== null) convertTextNode(node)

          if (root.nodeType === 1) convertElementAttributes(root)
          for (const element of root.querySelectorAll('*')) {
            convertElementAttributes(element)
            if (element.shadowRoot) scanRoot(element.shadowRoot)
          }
        }

        function startDomConversion() {
          if (observer !== null || !document.body) return
          observer = new MutationObserver((records) => {
            for (const record of records) {
              if (record.type === 'characterData') {
                convertTextNode(record.target)
              } else if (record.type === 'childList') {
                for (const added of record.addedNodes) {
                  if (added.nodeType === 3) convertTextNode(added)
                  else if (added.nodeType === 1) scanRoot(added)
                }
              } else if (record.type === 'attributes') {
                // React re-renders aria-label/title attributes directly.
                convertElementAttributes(record.target)
              }
            }
          })
          scanRoot(document.body)
          // Shadow roots attached after mount do not emit a light-DOM
          // mutation. A light periodic pass is the cheap safety net.
          scanTimer = window.setInterval(() => scanRoot(document.body), 2000)
        }

        function stopDomConversion() {
          if (observer !== null) {
            observer.disconnect()
            observer = null
          }
          if (scanTimer !== null) {
            window.clearInterval(scanTimer)
            scanTimer = null
          }
          for (const node of trackedTextNodes) {
            const source = trackedText.get(node)
            if (source !== undefined) node.nodeValue = source
          }
          for (const element of trackedAttributeElements) {
            const record = trackedAttributes.get(element)
            if (record === undefined) continue
            for (const [name, entry] of record) {
              if (element.hasAttribute(name)) element.setAttribute(name, entry.source)
            }
          }
          trackedText = new WeakMap()
          trackedTextNodes = new Set()
          ownTextWrites = new WeakSet()
          observedRoots = new WeakSet()
          trackedAttributes = new WeakMap()
          trackedAttributeElements = new Set()
        }

        function syncDomConversion() {
          const snapshot = typeof locale.getLocale === 'function' ? locale.getLocale() : undefined
          const active = snapshot?.active
          if (typeof active === 'string' && active.toLowerCase() === LOCALE.toLowerCase()) {
            startDomConversion()
          } else {
            stopDomConversion()
          }
        }

        function readSavedPreference() {
          try {
            const stored = window.localStorage.getItem(STORAGE_KEY)
            if (stored === LOCALE) return true
            if (stored !== null && stored.toLowerCase() === LEGACY_LOCALE.toLowerCase()) {
              window.localStorage.setItem(STORAGE_KEY, LOCALE)
              return true
            }
            // Seamless migration from the community pack this bundle replaces.
            // Its only stored value was the locale id.
            const legacy = window.localStorage.getItem(LEGACY_STORAGE_KEY)
            if (legacy === LOCALE || (legacy !== null && legacy.toLowerCase() === LEGACY_LOCALE.toLowerCase())) {
              window.localStorage.setItem(STORAGE_KEY, LOCALE)
              window.localStorage.removeItem(LEGACY_STORAGE_KEY)
              return true
            }
          } catch { /* private mode or unavailable storage */ }
          return false
        }

        function rememberActiveLocale() {
          const active = typeof locale.getLocale === 'function' ? locale.getLocale()?.active : undefined
          try {
            if (active === LOCALE) window.localStorage.setItem(STORAGE_KEY, LOCALE)
            else window.localStorage.removeItem(STORAGE_KEY)
          } catch { /* private mode or unavailable storage */ }
        }

        function refresh() {
          syncDictionaries()
          syncDomConversion()
          rememberActiveLocale()
        }

        // DSH's built-in locale preference can be in-memory during a hot
        // reload. Keep a tiny browser-local copy so the explicit selection
        // also survives reloads and profile toggles.
        const saved = readSavedPreference()
        if (saved && locale.getLocale()?.active !== LOCALE) {
          try { locale.setLocale(LOCALE) } catch (error) {
            console.warn('[dsh-locale-zh-hant] could not restore the saved locale', error)
          }
        }

        if (typeof locale.subscribe === 'function') keep(locale.subscribe(refresh))

        // Cordis runs the callback now and keeps its returned disposer for
        // plugin reload, disable, and uninstall.
        ctx.effect(() => () => {
          stopDomConversion()
          for (const dispose of [...disposers].reverse()) {
            try { dispose() } catch { /* already disposed */ }
          }
          disposers.clear()
          for (const record of dictionaries.values()) {
            if (typeof record.dispose === 'function') {
              try { record.dispose() } catch { /* already disposed */ }
            }
          }
          dictionaries.clear()
        }, 'zh-hant: locale lifetime')

        refresh()
      },
    }
  },
})
