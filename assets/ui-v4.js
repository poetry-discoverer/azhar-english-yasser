/* ============================================================
   آداب الإنجليزية — UI v4 behaviour layer  (2026-11-29)
   One entry point: loads ui-v4.css last, then does 4 small,
   reversible DOM fixes. Every block is wrapped in try/catch, so a
   failure in one never blocks the others or the page.
   Add with ONE line at the end of the page templates:
     <script src="assets/ui-v4.js" defer></script>
   (or append this file's contents to the end of assets/app.js)
   ============================================================ */
(function () {
  'use strict';
  var V = '4b';
  function base() {
    try {
      var s = [].slice.call(document.scripts).filter(function (x) { return /assets\/ui-v4\.js/.test(x.src) || /assets\/app\.js/.test(x.src); })[0];
      if (s && s.src) return s.src.replace(/(ui-v4|app)\.js.*$/, '');
    } catch (e) {}
    return 'assets/';
  }
  var B = base();

  /* 1 ─ load the stylesheet LAST so it beats header.css (injected at runtime) */
  function loadCSS() {
    if (document.getElementById('ui-v4-css')) return;
    var l = document.createElement('link');
    l.id = 'ui-v4-css';
    l.rel = 'stylesheet';
    l.href = B + 'ui-v4.css?v=' + V;
    document.head.appendChild(l);
  }

  /* 2 ─ header logo image is empty on exam.html (src="") → restore it */
  function fixLogo() {
    var img = document.querySelector('header.topbar .hl-i');
    if (img && !img.getAttribute('src')) img.setAttribute('src', B + 'icons/lit2-128.png');
  }

  /* 4 ─ bidi: keep Latin runs in Arabic headings as one LTR unit,
         so "الأفعال الشاذة (Irregular Verbs)" stops breaking as
         "(Irregular" / "Verbs)" and the colon lands correctly. */
  function esc(t) { return t.replace(/[&<>]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]; }); }
  function isolate(el) {
    var walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, {
      acceptNode: function (n) {
        var p = n.parentNode;
        if (!p || /^(SCRIPT|STYLE|BDI|TEXTAREA|CODE)$/.test(p.nodeName)) return NodeFilter.FILTER_REJECT;
        if (p.closest && p.closest('.en,bdi')) return NodeFilter.FILTER_REJECT;
        return /[A-Za-z]/.test(n.nodeValue) ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT;
      }
    });
    var nodes = [], n;
    while ((n = walker.nextNode())) nodes.push(n);
    nodes.forEach(function (node) {
      var t = node.nodeValue, out = '', last = 0, m;
      var re = /\(([A-Za-z][^()]{0,60})\)|([A-Za-z][A-Za-z0-9'\u2019\-]*(?:[ ,&\/\-]+[A-Za-z0-9'\u2019\-]+)*)/g;
      while ((m = re.exec(t))) {
        out += esc(t.slice(last, m.index));
        if (m[1] !== undefined) out += '<bdi class="nowrap">(' + esc(m[1]) + ')</bdi>';
        else out += '<bdi>' + esc(m[2]) + '</bdi>';
        last = m.index + m[0].length;
      }
      if (!last) return;
      out += esc(t.slice(last));
      var span = document.createElement('span');
      span.className = 'v4-bi';
      span.innerHTML = out;
      node.parentNode.replaceChild(span, node);
    });
  }
  function bidi() {
    var sel = ['h1', 'h2', '.course-h', '.node-label', '.lesson-head h1', '.card h2', '.plan-card h3', '.lesson-head .tags'];
    document.querySelectorAll(sel.join(',')).forEach(function (el) {
      try { isolate(el); } catch (e) {}
    });
  }

  /* 5 ─ lesson resources: 9 ragged "حمّل / فتح" boxes → one aligned list.
         Each download keeps its href and label; its "فتح" button moves
         to the end of the same row. Nothing is removed or reordered. */
  function resources() {
    var head = document.getElementById('lhead');
    if (!head) return;
    var kids = [].slice.call(head.children).filter(function (el) {
      return el.tagName === 'A' && el.classList.contains('pdf-link');
    });
    if (kids.length < 3) return;
    var list = document.createElement('div');
    list.className = 'res-list';
    kids.forEach(function (a) {
      if (a.classList.contains('vw')) return;
      var row = document.createElement('div');
      row.className = 'res-row';
      var lbl = document.createElement('a');
      lbl.className = 'rl';
      lbl.href = a.getAttribute('href') || '#';
      if (a.hasAttribute('download')) lbl.setAttribute('download', '');
      if (a.getAttribute('target')) lbl.setAttribute('target', a.getAttribute('target'));
      if (a.getAttribute('rel')) lbl.setAttribute('rel', a.getAttribute('rel'));
      lbl.innerHTML = a.innerHTML;
      row.appendChild(lbl);
      var nxt = a.nextElementSibling;
      if (nxt && nxt.tagName === 'A' && nxt.classList.contains('vw')) {
        var vw = document.createElement('a');
        vw.className = 'vw';
        vw.href = nxt.getAttribute('href') || '#';
        if (nxt.getAttribute('target')) vw.setAttribute('target', nxt.getAttribute('target'));
        if (nxt.getAttribute('rel')) vw.setAttribute('rel', nxt.getAttribute('rel'));
        vw.textContent = 'فتح';
        row.appendChild(vw);
        head.removeChild(nxt);
      }
      list.appendChild(row);
      head.removeChild(a);
    });
    var anchor = head.querySelector('.tags');
    if (anchor && anchor.nextSibling) head.insertBefore(list, anchor.nextSibling);
    else head.appendChild(list);
  }

  function boot() {
    try { loadCSS(); } catch (e) {}
    try { fixLogo(); } catch (e) {}
    try { bidi(); } catch (e) {}
    try { resources(); } catch (e) {}
  }
  if (document.readyState === 'loading') addEventListener('DOMContentLoaded', boot);
  else boot();
})();
