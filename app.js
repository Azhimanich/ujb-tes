'use strict';

// ---------- Logika kalkulator ----------
const state = {
  current: '0',     // angka yang sedang diketik / ditampilkan
  previous: null,   // operand kiri
  operator: null,   // '+', '-', '*', '/'
  fresh: false,     // true = ketikan berikutnya mengganti angka di layar
  error: false,
};

const SYMBOL = { '+': '+', '-': '−', '*': '×', '/': '÷' };
const MAX_DIGITS = 15;

const displayEl = document.getElementById('display');
const exprEl = document.getElementById('expr');

function compute(a, op, b) {
  switch (op) {
    case '+': return a + b;
    case '-': return a - b;
    case '*': return a * b;
    case '/': return b === 0 ? NaN : a / b;
  }
  return b;
}

// Bulatkan agar 0.1 + 0.2 tampil 0.3, bukan 0.30000000000000004
function normalize(n) {
  if (!Number.isFinite(n)) return n;
  return parseFloat(n.toPrecision(12));
}

function toText(n) {
  if (!Number.isFinite(n)) return 'Error';
  const s = String(n);
  if (s.replace(/[-.]/g, '').length > MAX_DIGITS || s.includes('e')) {
    return n.toExponential(8).replace(/\.?0+e/, 'e');
  }
  return s;
}

// Format tampilan Indonesia: titik untuk ribuan, koma untuk desimal
function format(text) {
  if (text === 'Error' || text.includes('e')) return text.replace('.', ',');
  const negative = text.startsWith('-');
  const [intPart, decPart] = text.replace('-', '').split('.');
  const grouped = intPart.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  return (negative ? '-' : '') + grouped + (decPart !== undefined ? ',' + decPart : '');
}

function inputDigit(d) {
  if (state.error) clearAll();
  if (state.fresh) {
    state.current = d;
    state.fresh = false;
    return;
  }
  if (state.current.replace(/[-.]/g, '').length >= MAX_DIGITS) return;
  state.current = state.current === '0' ? d : state.current === '-0' ? '-' + d : state.current + d;
}

function inputDot() {
  if (state.error) clearAll();
  if (state.fresh) {
    state.current = '0.';
    state.fresh = false;
    return;
  }
  if (!state.current.includes('.')) state.current += '.';
}

function setOperator(op) {
  if (state.error) return;
  const value = parseFloat(state.current);
  if (state.operator && !state.fresh) {
    const result = normalize(compute(state.previous, state.operator, value));
    if (!Number.isFinite(result)) return showError();
    state.previous = result;
    state.current = toText(result);
  } else if (!state.operator) {
    state.previous = value;
  }
  state.operator = op;
  state.fresh = true;
}

function equals() {
  if (state.error || !state.operator) return;
  const a = state.previous;
  const b = parseFloat(state.current);
  const result = normalize(compute(a, state.operator, b));
  exprEl.textContent = `${format(toText(a))} ${SYMBOL[state.operator]} ${format(toText(b))} =`;
  if (!Number.isFinite(result)) return showError();
  state.current = toText(result);
  state.previous = null;
  state.operator = null;
  state.fresh = true;
}

function toggleSign() {
  if (state.error) return;
  state.current = state.current.startsWith('-') ? state.current.slice(1) : '-' + state.current;
  if (state.current === '-0' && state.fresh) state.current = '0';
}

function percent() {
  if (state.error) return;
  const value = parseFloat(state.current);
  // 200 + 10% = 220 (persen dari operand kiri untuk + dan -)
  const result = state.operator && (state.operator === '+' || state.operator === '-')
    ? state.previous * value / 100
    : value / 100;
  state.current = toText(normalize(result));
  state.fresh = true;
}

function backspace() {
  if (state.error) return clearAll();
  if (state.fresh) return;
  state.current = state.current.slice(0, -1);
  if (state.current === '' || state.current === '-') state.current = '0';
}

function clearAll() {
  state.current = '0';
  state.previous = null;
  state.operator = null;
  state.fresh = false;
  state.error = false;
  exprEl.textContent = '';
}

function showError() {
  state.current = 'Error';
  state.previous = null;
  state.operator = null;
  state.fresh = true;
  state.error = true;
}

// ---------- Tampilan ----------
function render() {
  const text = format(state.current);
  displayEl.textContent = text;
  displayEl.classList.toggle('small', text.length > 9 && text.length <= 13);
  displayEl.classList.toggle('tiny', text.length > 13);

  if (state.operator) {
    exprEl.textContent = `${format(toText(state.previous))} ${SYMBOL[state.operator]}`;
  }
  document.querySelectorAll('.key.op').forEach((btn) => {
    btn.classList.toggle('active', state.fresh && btn.dataset.op === state.operator);
  });
}

function handle(btn) {
  if (btn.dataset.digit) inputDigit(btn.dataset.digit);
  else if (btn.dataset.op) setOperator(btn.dataset.op);
  else {
    switch (btn.dataset.action) {
      case 'dot': inputDot(); break;
      case 'equals': equals(); break;
      case 'clear': clearAll(); break;
      case 'sign': toggleSign(); break;
      case 'percent': percent(); break;
      case 'back': backspace(); break;
    }
  }
  render();
}

document.querySelector('.keys').addEventListener('click', (e) => {
  const btn = e.target.closest('button');
  if (btn) handle(btn);
});

// Dukungan keyboard
const KEYMAP = {
  Enter: '[data-action="equals"]', '=': '[data-action="equals"]',
  Escape: '[data-action="clear"]', Delete: '[data-action="clear"]',
  Backspace: '[data-action="back"]',
  '.': '[data-action="dot"]', ',': '[data-action="dot"]',
  '%': '[data-action="percent"]',
  '+': '[data-op="+"]', '-': '[data-op="-"]', '*': '[data-op="*"]', '/': '[data-op="/"]',
};

document.addEventListener('keydown', (e) => {
  const selector = /^\d$/.test(e.key) ? `[data-digit="${e.key}"]` : KEYMAP[e.key];
  if (!selector) return;
  e.preventDefault();
  const btn = document.querySelector(selector);
  btn.classList.add('pressed');
  setTimeout(() => btn.classList.remove('pressed'), 100);
  handle(btn);
});

render();

// ---------- PWA ----------
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch((err) => console.warn('SW gagal:', err));
  });
}

let deferredPrompt = null;
const installBtn = document.getElementById('install');

window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault();
  deferredPrompt = e;
  installBtn.hidden = false;
});

installBtn.addEventListener('click', async () => {
  if (!deferredPrompt) return;
  deferredPrompt.prompt();
  await deferredPrompt.userChoice;
  deferredPrompt = null;
  installBtn.hidden = true;
});

window.addEventListener('appinstalled', () => { installBtn.hidden = true; });
