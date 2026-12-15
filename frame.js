'use strict';
const frame = document.querySelector('main');
const article = document.querySelector('article');

// Only fit the article above the reading floor. Measure the actual language,
// font metrics and line wrapping instead of guessing from the device model.
const minSize = 12;
function fit() {
  frame.classList.remove('compact');
  article.style.fontSize = minSize + 'px';
  const fits = () => article.getBoundingClientRect().height <= available &&
    article.scrollWidth <= article.clientWidth;
  const space = () => {
    const style = getComputedStyle(frame);
    return frame.clientHeight - parseFloat(style.paddingTop) - parseFloat(style.paddingBottom);
  };
  let available = space();
  if (!fits()) {
    frame.classList.add('compact');
    available = space();
    if (!fits()) return false;
  }

  // The text is fixed. Start near its expected size and stop below 0.1px.
  let low = minSize;
  let high = Math.max(13, Math.sqrt(available * article.clientWidth) / 22);
  while (high - low > .08) {
    const size = (low + high) / 2;
    article.style.fontSize = size + 'px';
    if (fits()) low = size;
    else high = size;
  }
  article.style.fontSize = low + 'px';
  return true;
}

// Mirror alternate strips so the scrollwork meets at matching pixels.
// Odd counts keep both ends aligned with the original corners.
const ornament = document.createElement('div');
ornament.className = 'ornament';
ornament.setAttribute('aria-hidden', 'true');
frame.prepend(ornament);

let drawn;
function drawFrame() {
  const rim = frame.clientTop;
  const key = [frame.offsetWidth, frame.offsetHeight, rim].join();
  if (!rim || drawn === key) return;
  drawn = key;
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

// The fixed body follows dynamic browser bars. Observe it, not the content
// being resized, so font fitting cannot trigger a resize loop.
let previousWidth, previousHeight;
function layout(force = false) {
  const { width, height } = document.body.getBoundingClientRect();
  if (!force && width === previousWidth && height === previousHeight) return;
  previousWidth = width;
  previousHeight = height;
  if (!frame.clientWidth) return; // CSS already shows the small-window message.
  const visible = fit();
  frame.classList.toggle('too-small', !visible);
  if (visible) drawFrame();
}
layout();
if (document.fonts) document.fonts.addEventListener('loadingdone', () => layout(true));
if ('ResizeObserver' in window) {
  new ResizeObserver(() => layout()).observe(document.body);
} else {
  window.addEventListener('resize', () => layout());
}


if ('serviceWorker' in navigator && location.protocol !== 'file:' && window.isSecureContext) {
    const register = () => {
      navigator.serviceWorker.register('./sw.js', { updateViaCache: 'none' }).catch(() => {});
    };
    if (document.readyState === 'complete') register();
    else window.addEventListener('load', register, { once: true });
  }
