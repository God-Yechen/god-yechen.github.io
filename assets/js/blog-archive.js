(() => {
  if (window.__blogArchiveReady) return;
  window.__blogArchiveReady = true;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const digitStates = new WeakMap();
  const half = (name, value) => {
    const face = document.createElement('span');
    face.className = 'blog-flip-half ' + name;
    const text = document.createElement('span');
    text.textContent = value;
    face.append(text);
    return face;
  };
  function setDigit(digit, value, animate) {
    const previous = digit.dataset.value;
    if (previous === value && (animate || !digitStates.has(digit))) return;
    digitStates.get(digit)?.forEach(animation => animation.cancel());
    digitStates.delete(digit);
    digit.dataset.value = value;
    const top = half('blog-flip-top', value), bottom = half('blog-flip-bottom', value);
    digit.replaceChildren(top, bottom);
    if (!animate || previous === undefined || reduced.matches || !digit.animate) return;
    bottom.firstChild.textContent = previous;
    const turnTop = half('blog-flip-turn-top', previous), turnBottom = half('blog-flip-turn-bottom', value);
    digit.append(turnTop, turnBottom);
    const animations = [
      turnTop.animate([{transform:'rotateX(0deg)'},{transform:'rotateX(-90deg)'}], {duration:260,easing:'ease-in',fill:'forwards'}),
      turnBottom.animate([{transform:'rotateX(90deg)'},{transform:'rotateX(0deg)'}], {duration:300,delay:260,easing:'ease-out',fill:'both'})
    ];
    digitStates.set(digit, animations);
    Promise.all(animations.map(a => a.finished)).then(() => {
      if (digitStates.get(digit) !== animations) return;
      bottom.firstChild.textContent = value;
      turnTop.remove(); turnBottom.remove();
      animations.forEach(a => a.cancel());
      digitStates.delete(digit);
    }).catch(() => {});
  }
  function init() {
    const dialog = document.querySelector('[data-blog-archive-dialog]');
    const trigger = document.querySelector('[data-personal-menu]');
    if (!dialog || !trigger || trigger.dataset.archiveReady) return;
    trigger.dataset.archiveReady = 'true';
    const epoch = Date.parse(dialog.dataset.startTime || dialog.dataset.startDate + 'T00:00:00+08:00');
    const readout = dialog.querySelector('[data-blog-elapsed]');
    let timer;
    const render = animate => {
      if (!Number.isFinite(epoch)) { readout.textContent = '计时起点待设置'; return; }
      const elapsed = Math.max(0, Math.floor((Date.now() - epoch) / 1000));
      const values = { days:Math.floor(elapsed/86400), hours:Math.floor(elapsed/3600)%24, minutes:Math.floor(elapsed/60)%60, seconds:elapsed%60 };
      for (const [name,value] of Object.entries(values)) {
        const target = dialog.querySelector(`[data-flip-unit="${name}"]`);
        const text = String(value).padStart(name === 'days' ? 3 : 2, '0');
        const rebuild = target.children.length !== text.length;
        if (rebuild) {
          target.replaceChildren(...[...text].map(() => {
            const digit = document.createElement('span'); digit.className = 'blog-flip-digit'; return digit;
          }));
        }
        [...text].forEach((value,index) => setDigit(target.children[index],value,animate && !rebuild));
      }
      readout.textContent = `已一起走过 ${values.days} 天 ${values.hours} 时 ${values.minutes} 分 ${values.seconds} 秒`;
    };
    const stop = () => { clearTimeout(timer); timer = undefined; };
    const schedule = () => {
      stop();
      timer = setTimeout(() => {
        if (!dialog.open || document.hidden || !dialog.isConnected) return;
        render(true); schedule();
      }, 1000 - (Date.now() % 1000) + 15);
    };
    const synchronize = () => { stop(); render(false); if (!document.hidden) schedule(); };
    render(false);
    // Keep the existing menu's opening and keyboard handlers.
    trigger.addEventListener('click', synchronize, { capture:true });
    dialog.querySelector('[data-blog-archive-close]').addEventListener('click', () => dialog.close());
    dialog.addEventListener('close', stop);
    dialog.addEventListener('click', event => {
      const b = dialog.getBoundingClientRect();
      if (event.target === dialog && (event.clientX < b.left || event.clientX > b.right || event.clientY < b.top || event.clientY > b.bottom)) dialog.close();
    });
    document.addEventListener('visibilitychange', () => {
      if (dialog.open && !document.hidden) synchronize(); else stop();
    });
    reduced.addEventListener('change', () => { if (dialog.open) render(false); });
  }
  init();
  document.addEventListener('site:content-loaded', init);
})();
