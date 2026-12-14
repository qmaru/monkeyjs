// ==UserScript==
// @name         unlocked copy
// @namespace    qmaru
// @match        *://*/*
// @grant        none
// @run-at       document-start
// @version      1.0.0
// @description  Unlock right-click, copy and text selection
// ==/UserScript==

(function () {
    'use strict'

    const BLOCKED = new Set(['contextmenu', 'copy', 'cut', 'selectstart', 'dragstart', 'mousedown'])
    const origAdd = EventTarget.prototype.addEventListener
    EventTarget.prototype.addEventListener = function (type, listener, options) {
        try {
            if (BLOCKED.has(type)) {
                const src = String(listener)
                if (/preventDefault|returnValue\s*=\s*false|stopPropagation|stopImmediatePropagation/.test(src)) {
                    return
                }
            }
        } catch (e) { }
        return origAdd.call(this, type, listener, options)
    }

    const origOpen = window.open
    window.open = function (url) {
        if (document.__justCopied) { document.__justCopied = false; return null }
        return origOpen.apply(window, arguments)
    }

    function cleanup() {
        const INLINE = ['oncontextmenu', 'oncopy', 'oncut', 'onselectstart', 'ondragstart', 'onmousedown']
        INLINE.forEach(a => document.removeAttribute && document.documentElement.removeAttribute(a))
        document.querySelectorAll('[' + INLINE.join('],[') + ']').forEach(el => {
            INLINE.forEach(a => el.removeAttribute(a))
        })

        INLINE.forEach(k => { try { document[k] = null } catch (e) { } })

        let style = document.getElementById('__rk_style')
        if (!style) {
            style = document.createElement('style')
            style.id = '__rk_style'
            style.textContent = [
                '*{user-select:auto !important;-webkit-user-select:auto !important;',
                '  -moz-user-select:auto !important;-ms-user-select:auto !important;',
                '  pointer-events:auto !important;-webkit-touch-callout:default !important;}',
                'input,textarea{user-select:auto !important;}'
            ].join('');
            (document.head || document.documentElement).appendChild(style)
        }

        removeMasks()

        rewriteRivalRules()
        inlineSweep()
    }

    function rewriteRivalRules() {
        document.querySelectorAll('style').forEach(el => {
            if (el.id === '__rk_style') return
            const txt = el.textContent || ''
            if (/user-select\s*:\s*none/i.test(txt)) {
                el.textContent = txt.replace(/user-select\s*:\s*none/gi, 'user-select:auto')
            }
        })
    }

    function inlineSweep() {
        document.querySelectorAll('*').forEach(el => {
            try {
                const cs = getComputedStyle(el)
                if ((cs.userSelect || cs.webkitUserSelect) === 'none') {
                    el.style.setProperty('user-select', 'auto', 'important')
                    el.style.setProperty('-webkit-user-select', 'auto', 'important')
                }
            } catch (e) { }
        })
    }

    function removeMasks() {
        const w = window.innerWidth, h = window.innerHeight
        document.querySelectorAll('body *').forEach(el => {
            if (el.id === '__rk_style') return
            const cs = getComputedStyle(el)
            const pos = cs.position
            if (pos !== 'fixed' && pos !== 'absolute') return
            const r = el.getBoundingClientRect()
            const covers = r.width >= w * 0.9 && r.height >= h * 0.9
            const transparent = cs.backgroundColor === 'rgba(0, 0, 0, 0)' || cs.backgroundColor === 'transparent'
            const noText = !el.textContent || el.textContent.trim().length === 0
            const highZ = parseInt(cs.zIndex, 10) > 10 || cs.zIndex === 'auto'
            if (covers && (transparent || noText) && highZ) {
                el.style.setProperty('display', 'none', 'important')
            }
        })
    }

    ['contextmenu', 'copy', 'cut', 'selectstart', 'dragstart'].forEach(type => {
        window.addEventListener(type, function (e) {
            const t = e.target
            if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.isContentEditable)) return
            if (type === 'copy') document.__justCopied = true
            e.stopImmediatePropagation()
        }, true)
    })

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', cleanup)
    } else {
        cleanup()
    }

    let rkTimer = null
    const mo = new MutationObserver(() => {
        clearTimeout(rkTimer)
        rkTimer = setTimeout(() => {
            removeMasks()
            rewriteRivalRules()
            inlineSweep()
            if (!document.getElementById('__rk_style')) cleanup()
        }, 250)
    })
    if (document.body) mo.observe(document.body, { childList: true, subtree: true })
    else window.addEventListener('DOMContentLoaded', () => mo.observe(document.body, { childList: true, subtree: true }))
})()