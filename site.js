(() => {
  'use strict';

  const items = [...document.querySelectorAll('[data-category]')];
  if (items.length) {
    const filterBar = document.querySelector('[data-filter-bar]');
    const buttons = [...document.querySelectorAll('[data-filter]')];
    const switcher = document.querySelector('.lang-switch');
    const jump = document.querySelector('.project-jump');
    const projectFor = hash => {
      const target = document.getElementById(hash.slice(1));
      return target && target.closest('[data-category]');
    };
    const filterHash = category => category === 'all' ? '' : 'filter=' + category;
    let active = 'all';

    const applyFilter = category => {
      active = category;
      if (switcher) switcher.hash = filterHash(category);
      for (const button of buttons) {
        button.setAttribute('aria-pressed', String(button.dataset.filter === category));
      }
      for (const item of items) {
        item.hidden = category !== 'all' && item.dataset.category !== category;
      }
    };

    const syncAddress = () => {
      const project = projectFor(location.hash);
      if (project) {
        // A pasted address or Back may point to a project hidden by a filter.
        if (project.hidden) {
          applyFilter('all');
          const target = document.getElementById(location.hash.slice(1));
          target.focus({ preventScroll: true });
          target.scrollIntoView();
        }
        if (switcher) switcher.hash = location.hash;
        return;
      }
      const category = new URLSearchParams(location.hash.slice(1)).get('filter');
      if (buttons.some(button => button.dataset.filter === category)) applyFilter(category);
      else if (switcher) switcher.hash = filterHash(active);
    };

    if (filterBar) {
      filterBar.hidden = false;
      filterBar.addEventListener('click', event => {
        const button = event.target.closest('[data-filter]');
        if (!button) return;
        applyFilter(button.dataset.filter);
        // Keep shared links accurate without adding a Back step for each filter.
        if (location.protocol !== 'file:' && (projectFor(location.hash) || location.hash.startsWith('#filter='))) {
          const url = new URL(location.href);
          url.hash = filterHash(active);
          history.replaceState(history.state, '', url);
        }
      });
    }

    if (jump) jump.addEventListener('click', event => {
      const link = event.target.closest('a');
      if (!link || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      const project = projectFor(link.hash);
      if (!project) return;
      if (project.hidden) applyFilter('all');
      jump.open = false;
      if (switcher) switcher.hash = project.id;
    });

    syncAddress();
    window.addEventListener('hashchange', syncAddress);
  }

  if ('serviceWorker' in navigator && location.protocol !== 'file:' && window.isSecureContext) {
    const register = () => {
      navigator.serviceWorker.register('./sw.js', { updateViaCache: 'none' }).catch(() => {});
    };
    if (document.readyState === 'complete') register();
    else window.addEventListener('load', register, { once: true });
  }
})();
