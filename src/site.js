// Links that depend on the browser, and the switch of the New Year look.
const root = document.documentElement;

/** On a computer the button leads straight to the store of this browser. A phone gets the pages of the programs. */
function chooseLinks() {
  const agent = navigator.userAgent, stores = document.querySelectorAll('[data-store]');
  if (/Mobi|Android|iPhone|iPad/.test(agent) || navigator.maxTouchPoints > 1) {
    for (const link of document.querySelectorAll('[data-download]')) link.href = link.closest('.tile').querySelector('h2 a').href;
    return;
  }
  const store = /Firefox\//.test(agent) ? 'https://addons.mozilla.org/firefox/addon/mirix-together/'
    : /Chrome\//.test(agent) ? 'https://chromewebstore.google.com/detail/njhpmakeekhpmkfidipcoapgofhbjpod' : null;
  if (store) for (const link of stores) link.href = store;
}

let undress = null;

async function showSnow(isOn) {
  root.classList.toggle('winter', isOn);
  document.querySelector('.snow-switch').setAttribute('aria-pressed', isOn);
  if (!isOn) {
    undress?.();
    undress = null;
    return;
  }
  const { dress } = await import('./winter.js');
  if (root.classList.contains('winter')) undress ??= dress();
}

chooseLinks();
if (root.classList.contains('season')) {
  document.querySelector('.snow-switch').addEventListener('click', () => {
    const isOn = !root.classList.contains('winter');
    try { localStorage.setItem('snow', isOn ? 'on' : 'off'); } catch { /* the choice is just not remembered */ }
    showSnow(isOn);
  });
  showSnow(root.classList.contains('winter'));
}
