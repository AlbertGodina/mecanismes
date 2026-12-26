'use strict';
(() => {
  const root = document.documentElement;
  const theme = window.matchMedia('(prefers-color-scheme: dark)');
  const toggle = document.querySelector('#theme-toggle');
  const dark = () => root.dataset.theme ? root.dataset.theme === 'dark' : theme.matches;
  const updateTheme = () => { if(toggle) { toggle.querySelector('#theme-label').textContent = dark() ? 'Mode clar' : 'Mode fosc'; toggle.setAttribute('aria-pressed', String(dark())); }};
  toggle?.addEventListener('click', () => {
    root.dataset.theme = dark() ? 'light' : 'dark';
    try { localStorage.setItem('mecanismes:tema', root.dataset.theme); } catch {}
    updateTheme();
  });
  theme.addEventListener?.('change', updateTheme);
  updateTheme();
  const status = document.querySelector('#offline-status');
  const setStatus = s => { if (status) status.textContent = s; };
  if ('serviceWorker' in navigator && window.isSecureContext && location.protocol !== 'file:') {
    const script = document.currentScript.src;
    const base = new URL('../../', script);
    navigator.serviceWorker.register(new URL('sw.js', base),{updateViaCache:'none'}).then(() => navigator.serviceWorker.ready).then(() => {
      const connection = () => setStatus(navigator.onLine ? 'Material disponible sense connexió' : 'Sense connexió · còpia local');
      connection(); navigator.serviceWorker.addEventListener('controllerchange',()=>setStatus('Versió actualitzada · recarrega la pàgina')); window.addEventListener('online', connection); window.addEventListener('offline', connection);
    }).catch(() => setStatus('No s’ha pogut preparar la còpia sense connexió'));
  } else { setStatus('Mode local · obre els fitxers HTML'); }
})();
