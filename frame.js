'use strict';
const frame = document.querySelector('main');
const article = document.querySelector('article');

// Fit the entire text after font loading and whenever the viewport changes.
function fit() {
  frame.classList.add('fitted');
  const css = getComputedStyle(frame);
  const height = frame.clientHeight - parseFloat(css.paddingTop) - parseFloat(css.paddingBottom);
  let low = 1, high = Math.max(innerWidth, innerHeight) / 12;
  while (high - low > 0.02) {
    const size = (low + high) / 2;
    article.style.fontSize = size + 'px';
    if (article.getBoundingClientRect().height <= height && article.scrollWidth <= article.clientWidth)
      low = size;
    else high = size;
  }
  article.style.fontSize = low + 'px';
}
fit();
document.fonts.ready.then(fit);
window.addEventListener('resize', fit);
// Mirror alternate strips so the scrollwork meets at matching pixels.
// Odd counts keep both ends aligned with the original corners.
const ornament = document.createElement('div');
ornament.className = 'ornament';
ornament.setAttribute('aria-hidden', 'true');
frame.prepend(ornament);

function drawFrame() {
  const rim = frame.clientTop;
  const left = Math.round(rim * 129 / 103);
  const right = Math.round(rim * 140 / 103);
  const width = frame.offsetWidth - left - right;
  const height = frame.offsetHeight - rim * 2;
  const horizontal = 2 * Math.floor(width / (rim * 4.52) / 2) + 1;
  const vertical = 2 * Math.floor(height / (rim * 2.86) / 2) + 1;
  // Snap shared edges to whole pixels before reflecting each strip.
  const tracks = (total, n) => Array.from({length: n}, (_, i) =>
    Math.round(total * (i + 1) / n) - Math.round(total * i / n) + 'px').join(' ');
  ornament.style.inset = -rim + 'px';
  ornament.style.gridTemplateColumns = left + 'px ' + tracks(width, horizontal) + ' ' + right + 'px';
  ornament.style.gridTemplateRows = rim + 'px ' + tracks(height, vertical) + ' ' + rim + 'px';
  ornament.replaceChildren();
  for (let y = 0; y <= vertical + 1; y++) {
    for (let x = 0; x <= horizontal + 1; x++) {
      const col = x === 0 ? 0 : x > horizontal ? 2 : 1;
      const row = y === 0 ? 0 : y > vertical ? 2 : 1;
      if (col === 1 && row === 1) continue;
      const tile = document.createElement('div');
      tile.style.gridArea = (y + 1) + ' / ' + (x + 1);
      tile.style.backgroundSize = (73500 / [129,466,140][col]) + '% ' + (50200 / [103,295,104][row]) + '%';
      tile.style.backgroundPosition = [0,12900/269,100][col] + '% ' + [0,10300/207,100][row] + '%';
      tile.style.transform = 'scale(' + (col === 1 && x % 2 === 0 ? -1 : 1) + ',' +
        (row === 1 && y % 2 === 0 ? -1 : 1) + ')';
      ornament.append(tile);
    }
  }
  frame.classList.add('tiled');
}
drawFrame();
window.addEventListener('resize', drawFrame);

if ('serviceWorker' in navigator && location.protocol !== 'file:' && window.isSecureContext) {
    const register = () => {
      navigator.serviceWorker.register('./sw.js', { updateViaCache: 'none' }).catch(() => {});
    };
    if (document.readyState === 'complete') register();
    else window.addEventListener('load', register, { once: true });
  }
