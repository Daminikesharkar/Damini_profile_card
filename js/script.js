const root = document.documentElement;
const suspension = document.querySelector('.suspension');
const front = document.querySelector('.front');
const back = document.querySelector('.back');
const themeButton = document.querySelector('.theme-toggle');
const copyButton = document.querySelector('.copy');
const copyStatus = document.querySelector('.copy-status');
const email = 'kesharkardamini1234@gmail.com';
let statusTimer;

function setTheme(theme) {
  root.dataset.theme = theme;
  const next = theme === 'dark' ? 'light' : 'dark';
  themeButton.setAttribute('aria-label', `Switch to ${next} theme`);
  themeButton.title = `Switch to ${next} theme`;
  try { localStorage.setItem('damini-id-theme', theme); } catch { /* Storage may be disabled. */ }
}

let savedTheme = 'dark';
try {
  const stored = localStorage.getItem('damini-id-theme');
  if (stored === 'light' || stored === 'dark') savedTheme = stored;
} catch { /* Use the default theme when storage is unavailable. */ }
setTheme(savedTheme);

themeButton.addEventListener('click', () => {
  setTheme(root.dataset.theme === 'dark' ? 'light' : 'dark');
});

document.querySelectorAll('.flip').forEach(button => {
  button.addEventListener('click', () => {
    const showBack = suspension.classList.toggle('is-flipped');
    front.inert = showBack;
    back.inert = !showBack;
    (showBack ? back : front).querySelector('.flip').focus({ preventScroll: true });
    copyStatus.textContent = '';
  });
});

const canTilt = window.matchMedia('(hover: hover) and (pointer: fine)');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
suspension.addEventListener('pointermove', event => {
  if (!canTilt.matches || reducedMotion.matches) return;
  const bounds = suspension.getBoundingClientRect();
  const x = (event.clientX - bounds.left) / bounds.width - .5;
  const y = (event.clientY - bounds.top) / bounds.height - .5;
  suspension.style.setProperty('--tilt-x', `${-y * 7}deg`);
  suspension.style.setProperty('--tilt-y', `${x * 7}deg`);
});
suspension.addEventListener('pointerleave', () => {
  suspension.style.removeProperty('--tilt-x');
  suspension.style.removeProperty('--tilt-y');
});

function fallbackCopy(text) {
  const field = document.createElement('textarea');
  field.value = text;
  field.setAttribute('readonly', '');
  field.style.cssText = 'position:fixed;left:-9999px;top:0';
  document.body.appendChild(field);
  try {
    field.select();
    return document.execCommand('copy');
  } finally {
    field.remove();
    copyButton.focus({ preventScroll: true });
  }
}

copyButton.addEventListener('click', async () => {
  let copied = false;
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(email);
      copied = true;
    }
  } catch { /* Try the selection based fallback. */ }
  if (!copied) {
    try { copied = fallbackCopy(email); } catch { /* Show manual copy guidance. */ }
  }
  clearTimeout(statusTimer);
  copyStatus.textContent = copied ? 'Email copied ✓' : 'Copy unavailable. Select the email to copy.';
  statusTimer = setTimeout(() => { copyStatus.textContent = ''; }, 4000);
});
