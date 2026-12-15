const main = document.querySelector('main');
const paper = document.querySelector('.paper');
const article = document.querySelector('article');
const footer = document.querySelector('footer');
const pager = document.querySelector('#pager');
const [prev, next] = pager.querySelectorAll('button');
let page = 0, count = 1;

function show(n) {
  page = Math.max(0, Math.min(n, count - 1));
  article.style.transform = 'translateX(' + (-page * (paper.getBoundingClientRect().width + 32)) + 'px)';
  pager.querySelector('span').textContent = (page + 1) + ' / ' + count;
  prev.disabled = !page;
  next.disabled = page === count - 1;
  const box = paper.getBoundingClientRect();
  for (const a of article.querySelectorAll('a')) {
    a.inert = !Array.from(a.getClientRects()).some(r => r.left < box.right && r.right > box.left);
  }
}

function layout() {
  main.classList.add('ready');
  pager.hidden = true;
  article.style.height = 'auto';
  paper.style.height = 'auto';
  const style = getComputedStyle(main);
  const height = main.clientHeight - parseFloat(style.paddingTop) - parseFloat(style.paddingBottom);
  const room = () => Math.floor(height - footer.offsetHeight - parseFloat(getComputedStyle(footer).marginTop) - 2);
  let size = Math.min(34, Math.max(18, Math.ceil(paper.clientWidth / 23)));
  while (true) {
    main.style.fontSize = size + 'px';
    if (article.offsetHeight <= room() || size <= 16) break;
    size -= .5;
  }
  pager.hidden = article.offsetHeight <= room();
  if (!pager.hidden) {
    main.style.fontSize = Math.max(16, Math.min(23, paper.clientWidth / 34)) + 'px';
    pager.querySelector('span').textContent = '1 / 10';
    paper.style.height = article.style.height = room() + 'px';
  }
  count = Math.round((article.scrollWidth + 32) / (paper.getBoundingClientRect().width + 32));
  show(page);
}
prev.onclick = () => show(page - 1);
next.onclick = () => show(page + 1);
document.addEventListener('keydown', e => {
  if (e.altKey || e.ctrlKey || e.metaKey) return;
  if (e.key === 'ArrowRight') show(page + 1);
  if (e.key === 'ArrowLeft') show(page - 1);
});
window.addEventListener('resize', layout);
layout();
document.fonts.ready.then(layout);

(()=>{
  if ('serviceWorker' in navigator && location.protocol !== 'file:' && window.isSecureContext) {
    const register = () => {
      navigator.serviceWorker.register('./sw.js', { updateViaCache: 'none' }).catch(() => {});
    };
    if (document.readyState === 'complete') register();
    else window.addEventListener('load', register, { once: true });
  }
})();
