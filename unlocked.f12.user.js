// ==UserScript==
// @name         unlocked f12
// @namespace    qmaru
// @match        *://*/*
// @grant        none
// @version      1.0.0
// @description  Bypass debugger traps and restore DevTools
// ==/UserScript==
(function () {
    var run = function () { (function () { ['onkeydown', 'oncopy', 'oncut', 'onselectstart', 'oncontextmenu', 'onmousedown', 'ondragstart'].forEach(k => { try { document[k] = null } catch (e) { } }); var os = setTimeout, oi = setInterval; var bad = f => { try { return typeof f == 'function' && /debugger/.test(String(f)) } catch (e) { return false } }; setTimeout = (f, t) => bad(f) ? 0 : os.call(window, f, t); setInterval = (f, t) => bad(f) ? 0 : oi.call(window, f, t); for (var i = 1; i < 2000; i++) { clearTimeout(i); clearInterval(i) } var fz = Date.now(); Date.now = () => fz; var ol = console.log; console.log = function () { for (var i = 0; i < arguments.length; i++) { var a = arguments[i]; if (a && typeof a == 'object' && Object.prototype.hasOwnProperty.call(a, 'toString') && String(a.toString).indexOf('native') == -1) { try { a.toString = () => 'ok' } catch (e) { } } } return ol.apply(console, arguments) }; console.clear = () => { }; addEventListener('contextmenu', e => e.stopImmediatePropagation(), true); var s = document.createElement('style'); s.textContent = '*{user-select:auto!important}'; document.head.appendChild(s); document.querySelectorAll('video').forEach(v => { var u = v.currentSrc || v.src; if (u && /^https?:/.test(u)) { v.src = ''; v.load(); v.src = u; v.play().catch(() => { }) } }); var b = document.getElementById('replay'); if (b) b.click(); try { Object.defineProperty(window, 'outerWidth', { get: () => innerWidth + 60 }); Object.defineProperty(window, 'outerHeight', { get: () => innerHeight + 60 }) } catch (e) { };['log', 'debug', 'info', 'warn', 'error', 'table', 'trace', 'dir'].forEach(m => { console[m] = () => { } }) })() }
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', run)
    } else { run() }
    try { if (typeof TM !== 'undefined' && TM.registerMenuCommand) TM.registerMenuCommand('Run unlocked f12', run) } catch (e) { }
})()