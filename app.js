'use strict';
(() => {
  const card = document.getElementById('installCard');
  const btn = document.getElementById('installButton');
  const dlg = document.getElementById('installDialog');
  const standalone = () => window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true;
  let promptEvent = null;
  function updateInstall() { if (card) card.hidden = standalone(); }
  window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); promptEvent = e; updateInstall(); });
  window.addEventListener('appinstalled', () => { promptEvent = null; if(card)card.hidden = true; });
  if (btn) btn.addEventListener('click', async () => {
    if (promptEvent) {
      const prompt = promptEvent; promptEvent = null;
      try { await prompt.prompt(); const choice = await prompt.userChoice; if(choice.outcome === 'accepted') card.hidden=true; }
      catch { dlg?.showModal(); }
    } else { dlg?.showModal(); }
  });
  document.getElementById('closeInstall')?.addEventListener('click', () => dlg?.close());
  updateInstall();
  const offline = document.createElement('div');
  offline.className='offline-msg'; offline.setAttribute('role','status');offline.textContent='Sem internet. Arquivos locais e cortes guardados continuam disponíveis; links e transmissões precisam de conexão.';
  document.querySelector('header')?.after(offline);
  function updateNetwork(){offline.hidden=navigator.onLine;}
  window.addEventListener('online',updateNetwork);window.addEventListener('offline',updateNetwork);updateNetwork();
  if ('serviceWorker' in navigator && location.protocol !== 'file:') {
    navigator.serviceWorker.register('./sw.js',{scope:'./'}).catch(error=>console.warn('Modo offline indisponível:',error));
  }
})();
