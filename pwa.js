(() => {
  const install = document.getElementById('installApp');
  const guide = document.getElementById('installGuide');
  let promptEvent = null, reloading = false;
  const standalone = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  function syncInstall() { install.hidden = standalone(); }
  syncInstall();
  window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); promptEvent = e; syncInstall(); });
  window.addEventListener('appinstalled', () => { promptEvent = null; install.hidden = true; });
  install.addEventListener('click', async () => {
    if (promptEvent) {
      const e = promptEvent; promptEvent = null;
      try { await e.prompt(); await e.userChoice; } catch (_) { guide.showModal(); }
    } else guide.showModal();
  });
  document.getElementById('closeInstall').onclick = () => guide.close();
  if (!('serviceWorker' in navigator) || !window.isSecureContext || location.protocol === 'file:') return;
  const hadController = Boolean(navigator.serviceWorker.controller);
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    // Apply a new release on the home screen without interrupting a test or card set.
    if (hadController && page === 'home' && !guide.open && !reloading) {
      reloading = true; location.reload();
    }
  });
  navigator.serviceWorker.register('./sw.js').catch(err => console.warn('Offline cache unavailable:', err));
})();
