// Shared by every page. Loaded in <head> so a saved theme applies before the page paints.
(function () {
  'use strict';
  var root = document.documentElement;
  try {
    var saved = localStorage.getItem('cfp-theme');
    if (saved === 'light' || saved === 'dark') root.setAttribute('data-theme', saved);
  } catch (e) {}

  var SUN = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4"></circle><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"></path></svg>';
  var MOON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"></path></svg>';

  function isDark() { return /dark/.test(getComputedStyle(root).colorScheme); }

  // The last menu item: "Night mode" with a switch showing whether it's on.
  function drawButton() {
    var b = document.getElementById('theme');
    if (!b) return;
    var dark = isDark(), label = dark ? 'Switch to light theme' : 'Switch to dark theme';
    // In the menu it's a switch: its label stays and the switch shows the state.
    if (b.classList.contains('menu-theme')) { b.setAttribute('aria-checked', dark ? 'true' : 'false'); return; }
    b.innerHTML = dark ? SUN : MOON;
    b.setAttribute('aria-label', label);
    b.title = label;
  }

  // The menu at the top left: opens from its button, closes on a choice, a click elsewhere or Escape.
  function setupMenu() {
    var btn = document.getElementById('menu-btn'), panel = document.getElementById('menu-panel');
    if (!btn || !panel) return;
    function open(on) {
      panel.hidden = !on;
      btn.setAttribute('aria-expanded', on ? 'true' : 'false');
    }
    btn.addEventListener('click', function (e) { e.stopPropagation(); open(panel.hidden); });
    panel.addEventListener('click', function (e) { if (e.target.closest('a')) open(false); });
    document.addEventListener('click', function (e) { if (!panel.hidden && !e.target.closest('.menu')) open(false); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !panel.hidden) { open(false); btn.focus(); } });
  }

  // Tabs that don't fit on a narrow screen go into a "More" menu at the end of the row, last tab first.
  // The tab being shown always stays in the row. Re-fitted when the screen width or the current tab changes.
  function setupTabs() {
    var nav = document.querySelector('.header-bar .tabs');
    if (!nav) return;
    var links = [].slice.call(nav.querySelectorAll('a'));
    var more = document.createElement('div');
    more.className = 'tabs-more';
    more.innerHTML = '<button type="button" class="tabs-more-btn" aria-expanded="false" aria-controls="tabs-more-panel">More<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6"></path></svg></button><div class="tabs-more-panel" id="tabs-more-panel" hidden></div>';
    var btn = more.firstChild, panel = more.lastChild, busy = false;
    function open(on) { panel.hidden = !on; btn.setAttribute('aria-expanded', on ? 'true' : 'false'); }
    // Re-fitting leaves an open menu open, unless no tab needs it any more.
    function fit() {
      busy = true;
      lastW = nav.parentNode.clientWidth;
      links.forEach(function (a) { nav.appendChild(a); });
      if (more.parentNode) nav.removeChild(more);
      nav.classList.remove('has-more');
      if (nav.scrollWidth > nav.clientWidth + 1) {
        nav.classList.add('has-more');
        nav.appendChild(more);
        for (var i = links.length - 1; i >= 0 && nav.scrollWidth > nav.clientWidth + 1; i--) {
          if (links[i].hasAttribute('aria-current')) continue;
          panel.insertBefore(links[i], panel.firstChild);
        }
      }
      if (!more.parentNode) open(false);
      busy = false;
    }
    var queued = false, lastW = 0;
    function later() { if (busy || queued) return; queued = true; requestAnimationFrame(function () { queued = false; fit(); }); }
    btn.addEventListener('click', function (e) { e.stopPropagation(); open(panel.hidden); });
    panel.addEventListener('click', function (e) { if (e.target.closest('a')) open(false); });
    document.addEventListener('click', function (e) { if (!panel.hidden && !more.contains(e.target)) open(false); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !panel.hidden) { open(false); btn.focus(); } });
    new MutationObserver(later).observe(nav, { subtree: true, attributes: true, attributeFilter: ['aria-current'] });
    // Only width matters: phones fire resize when the address bar hides on scroll.
    window.addEventListener('resize', function () { if (nav.parentNode.clientWidth !== lastW) later(); });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(later);
    fit();
  }

  document.addEventListener('DOMContentLoaded', function () {
    drawButton();
    setupMenu();
    setupTabs();
    var b = document.getElementById('theme');
    if (b) b.addEventListener('click', function () {
      var next = isDark() ? 'light' : 'dark';
      root.setAttribute('data-theme', next);
      try { localStorage.setItem('cfp-theme', next); } catch (e) {}
      drawButton();
    });
    try { matchMedia('(prefers-color-scheme: dark)').addEventListener('change', drawButton); } catch (e) {}
  });
})();
