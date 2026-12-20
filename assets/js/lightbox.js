(function () {
  var MIN_SCALE = 0.2;
  var MAX_SCALE = 12;
  var BTN_STEP = 1.3;
  var WHEEL_STEP = 1.15;
  var FIT_PAD = 56; // px of breathing room around the fitted content

  function contentSize(node) {
    if (node.tagName.toLowerCase() === 'svg') {
      var vb = node.viewBox && node.viewBox.baseVal;
      if (vb && vb.width && vb.height) return { w: vb.width, h: vb.height };
    } else if (node.naturalWidth && node.naturalHeight) {
      return { w: node.naturalWidth, h: node.naturalHeight };
    }
    var r = node.getBoundingClientRect();
    return { w: r.width || 800, h: r.height || 600 };
  }

  function openLightbox(node) {
    var size = contentSize(node);

    var overlay = document.createElement('dialog');
    overlay.className = 'fission-lightbox';
    overlay.setAttribute('aria-label', 'Zoomed content');
    overlay.innerHTML =
      '<div class="fission-lightbox__panel">' +
      '<div class="fission-lightbox__stage"></div>' +
      '<div class="fission-lightbox__controls">' +
      '<button class="fission-lightbox__btn" data-zoom="in" aria-label="Zoom in" title="Zoom in">+</button>' +
      '<button class="fission-lightbox__btn" data-zoom="out" aria-label="Zoom out" title="Zoom out">&minus;</button>' +
      '<button class="fission-lightbox__btn" data-zoom="close" aria-label="Close" title="Close">&times;</button>' +
      '</div>' +
      '<div class="fission-lightbox__hint">Scroll or pinch to zoom &middot; drag to pan &middot; double-click to reset &middot; Esc to close</div>' +
      '</div>';
    var panel = overlay.firstChild;
    var stage = panel.querySelector('.fission-lightbox__stage');

    // Clone at natural (viewBox / intrinsic) size; inline max-width styles
    // would otherwise fight the transform math. Keep the id: mermaid embeds
    // a <style> scoped to the svg id, so the clone stays styled.
    var content = node.cloneNode(true);
    content.removeAttribute('style');
    content.removeAttribute('tabindex');
    content.removeAttribute('role');
    content.removeAttribute('aria-label');
    content.classList.remove('fission-zoomable');
    content.setAttribute('width', size.w);
    content.setAttribute('height', size.h);
    stage.appendChild(content);

    document.body.appendChild(overlay);
    overlay.showModal();
    document.body.style.overflow = 'hidden';

    var scale = 1;
    var tx = 0;
    var ty = 0;

    function apply() {
      stage.style.transform = 'translate(' + tx + 'px,' + ty + 'px) scale(' + scale + ')';
    }

    // Fit within the panel with FIT_PAD margins; never upscale small
    // content past natural size — whitespace beats blur.
    function fit() {
      var pw = panel.clientWidth;
      var ph = panel.clientHeight;
      scale = Math.min((pw - 2 * FIT_PAD) / size.w, (ph - 2 * FIT_PAD) / size.h, 1);
      scale = Math.max(scale, MIN_SCALE);
      tx = (pw - size.w * scale) / 2;
      ty = (ph - size.h * scale) / 2;
      apply();
    }

    // Zoom keeping the panel-relative point (px, py) fixed on screen.
    // Stage has transform-origin 0 0, so: tx' = px − (px − tx)·f.
    function zoomAt(px, py, factor) {
      var next = Math.min(MAX_SCALE, Math.max(MIN_SCALE, scale * factor));
      factor = next / scale;
      if (factor === 1) return;
      tx = px - (px - tx) * factor;
      ty = py - (py - ty) * factor;
      scale = next;
      apply();
    }

    function close() {
      overlay.close();
    }

    overlay.addEventListener('close', function () {
      overlay.remove();
      document.body.style.overflow = '';
    });

    panel.addEventListener('wheel', function (e) {
      e.preventDefault();
      var rect = panel.getBoundingClientRect();
      // ctrlKey wheel is a macOS trackpad pinch — track it continuously.
      var factor = e.ctrlKey
        ? Math.exp(-e.deltaY * 0.01)
        : (e.deltaY < 0 ? WHEEL_STEP : 1 / WHEEL_STEP);
      zoomAt(e.clientX - rect.left, e.clientY - rect.top, factor);
    }, { passive: false });

    // One pointer pans, two pinch-zoom around their midpoint.
    var pointers = new Map();
    panel.addEventListener('pointerdown', function (e) {
      if (e.target.closest('.fission-lightbox__controls')) return;
      e.preventDefault();
      pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      // Best-effort: keeps the drag when the pointer leaves the panel.
      try { panel.setPointerCapture(e.pointerId); } catch (err) {}
    });
    panel.addEventListener('pointermove', function (e) {
      var prev = pointers.get(e.pointerId);
      if (!prev) return;
      if (pointers.size === 1) {
        tx += e.clientX - prev.x;
        ty += e.clientY - prev.y;
        apply();
      } else if (pointers.size === 2) {
        var rect = panel.getBoundingClientRect();
        var entries = Array.from(pointers.entries());
        var other = entries[0][0] === e.pointerId ? entries[1][1] : entries[0][1];
        var prevMidX = (prev.x + other.x) / 2 - rect.left;
        var prevMidY = (prev.y + other.y) / 2 - rect.top;
        var prevDist = Math.hypot(prev.x - other.x, prev.y - other.y);
        var midX = (e.clientX + other.x) / 2 - rect.left;
        var midY = (e.clientY + other.y) / 2 - rect.top;
        var dist = Math.hypot(e.clientX - other.x, e.clientY - other.y);
        if (prevDist > 0) zoomAt(prevMidX, prevMidY, dist / prevDist);
        tx += midX - prevMidX;
        ty += midY - prevMidY;
        apply();
      }
      pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    });
    function releasePointer(e) {
      pointers.delete(e.pointerId);
    }
    panel.addEventListener('pointerup', releasePointer);
    panel.addEventListener('pointercancel', releasePointer);

    panel.addEventListener('dblclick', function (e) {
      if (!e.target.closest('.fission-lightbox__controls')) fit();
    });
    panel.querySelector('[data-zoom="in"]').addEventListener('click', function () {
      zoomAt(panel.clientWidth / 2, panel.clientHeight / 2, BTN_STEP);
    });
    panel.querySelector('[data-zoom="out"]').addEventListener('click', function () {
      zoomAt(panel.clientWidth / 2, panel.clientHeight / 2, 1 / BTN_STEP);
    });
    panel.querySelector('[data-zoom="close"]').addEventListener('click', close);
    overlay.addEventListener('click', function (e) {
      if (e.target === overlay) close();
    });

    fit();
  }

  // Mermaid replaces its contents asynchronously. Resolve the SVG on activation.
  const targets = '.td-content .mermaid, .td-content .post-img img, .td-content > img, .td-content p > img, .td-content .td-post-card img';
  document.querySelectorAll(targets).forEach(function (target) {
    if (target.closest('a, button')) return;
    target.classList.add('fission-zoomable');
    target.tabIndex = 0;
    target.setAttribute('role', 'button');
    target.setAttribute('aria-label', 'Zoom ' + (target.alt || (target.matches('img') ? 'image' : 'diagram')));
    target.addEventListener('click', function () {
      const node = target.matches('img') ? target : target.querySelector('svg');
      if (node) openLightbox(node);
    });
    target.addEventListener('keydown', function (event) {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        target.click();
      }
    });
  });
})();
