'use strict';

function hostingWidgetPaints880(style) {
  const clip = String(style.clipPath || '').toLowerCase().replace(/[\s,"']/g,'');
  return style.display !== 'none' && !['hidden','collapse'].includes(style.visibility) &&
    Number(style.opacity) !== 0 && clip !== 'path(m00z)';
}

// Preserve the face ratio and all key hit boxes. Move into unused top space
// before reducing size for a genuinely visible bottom hosting control.
function calculatorFit880(box, keys, obstacles = [], ratio = 506/1059) {
  let width = Math.max(0,Math.min(box.width,box.height*ratio));
  for (let pass=0;pass<=keys.length;pass++) {
    const height=width/ratio, left=box.left+(box.width-width)/2;
    let top=box.top+(box.height-height)/2, limit=width;
    for (const obstacle of obstacles) for (const key of keys) {
      if (left+key.right*width<=obstacle.left || left+key.left*width>=obstacle.right ||
          top+key.top*height>=obstacle.bottom || top+key.bottom*height+3<=obstacle.top) continue;
      top=Math.max(box.top,Math.min(top,obstacle.top-3-key.bottom*height));
      limit=Math.min(limit,Math.max(0,(obstacle.top-3-box.top)/key.bottom*ratio));
    }
    if (limit>=width-.01) return {width,height,left,top};
    width=Math.max(0,limit);
  }
  return {width,height:width/ratio,left:box.left+(box.width-width)/2,top:box.top};
}

// Application controls stay outside the calculator's state and LCD renderer.
function initializeMobile880() {
  const stage = document.getElementById('device-stage');
  const device = document.getElementById('device');
  const modal = document.getElementById('utility-dialog');
  const menuButton = document.getElementById('app-menu-button');
  let panel, fitting = false;
  const resetTouch = () => document.dispatchEvent(new Event('calculator-interaction-reset'));
  const keyBoxes=KEYS.map(key => ({left:(key.x-key.width/2)/FACE_WIDTH,
    right:(key.x+key.width/2)/FACE_WIDTH,top:(key.y-key.height/2)/FACE_HEIGHT,
    bottom:(key.y+key.height/2)/FACE_HEIGHT}));

  function fit() {
    if (fitting) return;
    fitting = true;
    const r = stage.getBoundingClientRect(), css = getComputedStyle(stage);
    const box={left:r.left+parseFloat(css.paddingLeft),top:r.top+parseFloat(css.paddingTop),
      width:r.width-parseFloat(css.paddingLeft)-parseFloat(css.paddingRight),
      height:r.height-parseFloat(css.paddingTop)-parseFloat(css.paddingBottom)};
    const frame=document.getElementById('nl-badge-frame') || document.getElementById('nl-hud-frame');
    const badge=frame?.getBoundingClientRect();
    // A fully clipped iframe has no painted or interactive area to reserve.
    // Reading its visibility never changes or hides the platform's badge.
    const obstacles=badge?.height>0 && badge.height<=120 && badge.top>box.top &&
      hostingWidgetPaints880(getComputedStyle(frame)) ? [badge] : [];
    const layout=calculatorFit880(box,keyBoxes,obstacles);
    device.style.setProperty('--device-width',layout.width+'px');
    device.style.marginBottom='0px';
    device.style.transform='translateY('+(layout.top-box.top-(box.height-layout.height)/2)+'px)';
    fitting = false;
  }
  const sizing = new ResizeObserver(fit); sizing.observe(stage);
  const badgeChanges = new MutationObserver(fit);
  let trackedBadge;
  const watchBadge = () => {
    const badge = document.getElementById('nl-badge-frame') || document.getElementById('nl-hud-frame');
    if (badge !== trackedBadge) {
      if (trackedBadge) sizing.unobserve(trackedBadge);
      badgeChanges.disconnect();
      trackedBadge=badge;
      if (badge) {
        sizing.observe(badge);
        badgeChanges.observe(badge,{attributes:true,attributeFilter:['style','class','hidden']});
      }
    }
    fit();
  };
  new MutationObserver(watchBadge).observe(document.body, {childList:true}); watchBadge();
  window.addEventListener('resize', fit);
  window.visualViewport?.addEventListener('resize', fit);
  fit();

  function open(id) {
    const next = document.getElementById(id);
    if (!next?.classList.contains('app-dialog')) return;
    resetTouch();
    if (panel) panel.hidden = true;
    panel = next; panel.hidden = false; panel.scrollTop = 0;
    modal.dataset.panel = id;
    modal.style.left = ''; modal.style.top = '';
    modal.setAttribute('aria-labelledby', panel.getAttribute('aria-labelledby'));
    if (!modal.open) { modal.returnValue=''; modal.showModal(); }
    panel.querySelector('[data-close-dialog]').focus({preventScroll:true});
    modal.dispatchEvent(new Event('shell-panel-change'));
    if (id === 'zoom-panel') syncZoom();
    positionMenu();
  }
  function positionMenu() {
    if (!modal.open || panel?.id !== 'app-menu') return;
    const r = menuButton.getBoundingClientRect();
    modal.style.left = Math.max(6, Math.min(r.left, innerWidth-modal.offsetWidth-6)) + 'px';
    modal.style.top = Math.max(6, Math.min(r.bottom+6, innerHeight-modal.offsetHeight-6)) + 'px';
  }
  menuButton.addEventListener('click', () => open('app-menu'));
  for (const button of document.querySelectorAll('[data-panel]'))
    button.addEventListener('click', () => open(button.dataset.panel));
  for (const button of document.querySelectorAll('[data-close-dialog]'))
    button.addEventListener('click', () => modal.close());
  modal.addEventListener('close', () => {
    if (modal.open) return;
    resetTouch(); if (panel) panel.hidden = true; panel = null;
    (modal.returnValue==='keylog' ? device : menuButton).focus({preventScroll:true});
  });
  let backdrop = false;
  modal.addEventListener('pointerdown', e => { backdrop = e.target === modal; });
  modal.addEventListener('pointercancel', () => { backdrop = false; });
  modal.addEventListener('click', e => { if (backdrop && e.target === modal) modal.close(); backdrop = false; });
  window.addEventListener('resize', positionMenu);

  const highlight = document.getElementById('key-highlight');
  try { highlight.checked = localStorage.getItem(storageKey+'.highlight') === 'true'; } catch (_) {}
  highlight.addEventListener('change', () => {
    try { localStorage.setItem(storageKey+'.highlight', String(highlight.checked)); } catch (_) {}
    if (!highlight.checked) for (const key of buttons.values()) key.classList.remove('last-pressed');
  });

  const zoom = document.getElementById('lcd-zoom');
  function syncZoom() {
    if (!modal.open || panel?.id !== 'zoom-panel') return;
    const target = document.getElementById('zoom-device');
    const clone = screen.cloneNode(true); clone.removeAttribute('id');
    clone.removeAttribute('aria-live');
    for (const node of clone.querySelectorAll('[id]')) node.removeAttribute('id');
    target.replaceChildren(clone);
    target.style.width = Number(zoom.value) * 100 + '%';
    document.getElementById('lcd-zoom-value').value = Math.round(Number(zoom.value)*100)+'%';
  }
  zoom.addEventListener('input', syncZoom);
  new MutationObserver(syncZoom).observe(screen, {childList:true, subtree:true});

  // A host page must grant allow="fullscreen" before an embedded machine can use it.
  const fullscreen = document.getElementById('fullscreen-button');
  fullscreen.hidden = !document.fullscreenEnabled;
  fullscreen.addEventListener('click', async () => {
    modal.close();
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await document.documentElement.requestFullscreen();
    } catch (_) { /* The browser or host page can still refuse; the machine stays usable. */ }
  });
  document.addEventListener('fullscreenchange', () => {
    document.getElementById('fullscreen-label').textContent = document.fullscreenElement ? 'Thoát toàn màn hình' : 'Toàn màn hình'; fit();
  });
}

if (typeof module === 'object' && module.exports) module.exports={calculatorFit880,hostingWidgetPaints880};
