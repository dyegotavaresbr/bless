/* Botão "Instalar app": no iPhone/iPad explica como adicionar à Tela de Início;
   no Android/Chrome usa o convite de instalação do navegador. */
(() => {
  const nav = window.navigator, ua = nav.userAgent || '';
  const standalone = nav.standalone === true || matchMedia('(display-mode: standalone)').matches;
  const ios = /iPad|iPhone|iPod/.test(ua) || (nav.platform === 'MacIntel' && nav.maxTouchPoints > 1);
  const nome = (document.querySelector('meta[name="apple-mobile-web-app-title"]') || {}).content || document.title;
  const slots = [...document.querySelectorAll('[data-instalar]')];
  if (standalone || !slots.length) return;
  let convite = null;
  const mostrar = () => slots.forEach(b => { b.hidden = false; });
  if (ios) mostrar();
  addEventListener('beforeinstallprompt', e => { e.preventDefault(); convite = e; mostrar(); });
  addEventListener('appinstalled', () => slots.forEach(b => { b.hidden = true; }));

  const ico = {
    share: '<svg viewBox="0 0 24 24"><path d="M12 3v12M8 7l4-4 4 4"/><path d="M6 11H5a1 1 0 0 0-1 1v8a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-8a1 1 0 0 0-1-1h-1"/></svg>',
    mais: '<svg viewBox="0 0 24 24"><rect x="4" y="4" width="16" height="16" rx="4"/><path d="M12 8v8M8 12h8"/></svg>',
    ok: '<svg viewBox="0 0 24 24"><path d="m5 12 4 4 10-10"/></svg>'
  };
  const css = `.inst{position:fixed;inset:0;z-index:9999;display:grid;align-items:end;justify-items:center;font:15px/1.45 system-ui,-apple-system,sans-serif}
  .inst__bg{position:absolute;inset:0;background:rgb(20 16 12/.45);backdrop-filter:blur(3px);-webkit-backdrop-filter:blur(3px)}
  .inst__box{position:relative;width:min(440px,100%);background:#fffdfb;color:#2f2721;border-radius:22px 22px 0 0;padding:22px 22px calc(22px + env(safe-area-inset-bottom));box-shadow:0 -10px 40px rgb(0 0 0/.18);animation:instUp .35s cubic-bezier(.2,.8,.2,1)}
  @keyframes instUp{from{transform:translateY(100%)}}
  .inst h2{margin:0 0 4px;font-size:19px;font-weight:600}.inst p{margin:0 0 14px;color:#85776b;font-size:14px}
  .inst ol{list-style:none;margin:0 0 16px;padding:0;display:grid;gap:10px}
  .inst li{display:flex;align-items:center;gap:12px;padding:10px 12px;border-radius:14px;background:#f4ede6}
  .inst li b{font-weight:600}.inst__n{flex:none;width:34px;height:34px;border-radius:10px;display:grid;place-items:center;background:#fff;color:#0a84ff;box-shadow:0 1px 3px rgb(0 0 0/.1)}
  .inst svg{width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
  .inst__x{width:100%;padding:13px;border:0;border-radius:999px;background:#2f2721;color:#fff;font:600 15px system-ui,sans-serif}`;

  function folha() {
    if (!document.getElementById('instCss')) { const s = document.createElement('style'); s.id = 'instCss'; s.textContent = css; document.head.append(s); }
    const w = document.createElement('div'); w.className = 'inst'; w.setAttribute('role', 'dialog'); w.setAttribute('aria-modal', 'true'); w.setAttribute('aria-label', 'Instalar app');
    const safari = !/CriOS|FxiOS|EdgiOS|OPiOS/.test(ua);
    w.innerHTML = `<div class="inst__bg"></div><div class="inst__box">
      <h2>Instale o app ${nome}</h2><p>Fica na Tela de Início do seu ${/iPad/.test(ua) ? 'iPad' : 'iPhone'} e abre em tela cheia, como um aplicativo.</p>
      <ol>
        <li><span class="inst__n">${ico.share}</span><span>Toque em <b>Compartilhar</b> ${safari ? 'na barra do Safari (se não aparecer, toque em <b>•••</b> primeiro)' : 'no menu do navegador'}</span></li>
        <li><span class="inst__n">${ico.mais}</span><span>Escolha <b>Adicionar à Tela de Início</b> (role a lista se precisar)</span></li>
        <li><span class="inst__n">${ico.ok}</span><span>Toque em <b>Adicionar</b>, no canto de cima</span></li>
      </ol>
      <button class="inst__x" type="button">Entendi</button></div>`;
    const fechar = () => w.remove();
    w.querySelector('.inst__bg').onclick = fechar; w.querySelector('.inst__x').onclick = fechar;
    addEventListener('keydown', function k(e) { if (e.key === 'Escape') { fechar(); removeEventListener('keydown', k); } });
    document.body.append(w); w.querySelector('.inst__x').focus();
  }
  slots.forEach(b => b.addEventListener('click', async () => {
    if (convite) { convite.prompt(); const r = await convite.userChoice; if (r.outcome === 'accepted') slots.forEach(x => { x.hidden = true; }); convite = null; return; }
    folha();
  }));
})();
