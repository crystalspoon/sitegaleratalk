/*
 * GaleraTalkapp — aviso de cookies (LGPD)
 * Uso: <script src="/cookie-consent.js" defer></script> antes de </body>.
 *
 * Para rodar algo só quando a pessoa aceitar estatísticas:
 *   GaleraCookies.quandoPermitido('estatisticas', () => { ...contador de visitas... });
 * Para reabrir as preferências: qualquer elemento com o atributo data-abrir-cookies.
 */
(function () {
  'use strict';

  var CHAVE = 'galeratalk_cookies_v1';
  var VERSAO = 1;
  var callbacks = { estatisticas: [] };

  function ler() {
    try {
      var v = JSON.parse(localStorage.getItem(CHAVE));
      return v && v.versao === VERSAO ? v : null;
    } catch (e) { return null; }
  }

  function salvar(estatisticas) {
    var escolha = { versao: VERSAO, essenciais: true, estatisticas: !!estatisticas, data: new Date().toISOString() };
    try { localStorage.setItem(CHAVE, JSON.stringify(escolha)); } catch (e) {}
    // o servidor só conta visitante único (código anônimo do dia) se este cookie for 1
    document.cookie = 'gt_estat=' + (escolha.estatisticas ? 1 : 0) + '; Max-Age=31536000; Path=/; SameSite=Lax' + (location.protocol === 'https:' ? '; Secure' : '');
    document.dispatchEvent(new CustomEvent('galeratalk:cookies', { detail: escolha }));
    if (escolha.estatisticas) {
      callbacks.estatisticas.splice(0).forEach(function (fn) { try { fn(); } catch (e) {} });
    }
    return escolha;
  }

  var css = '' +
    '#gt-cookies{position:fixed;left:16px;right:16px;bottom:16px;z-index:9999;max-width:560px;margin-left:auto;' +
    'background:#1f1f28;color:#e9e7f2;border:1px solid #2e2e3a;border-radius:20px;padding:20px 22px;' +
    'font-family:Poppins,system-ui,sans-serif;font-size:15px;line-height:1.55;box-shadow:0 18px 40px rgba(0,0,0,.45);' +
    'opacity:0;transform:translateY(12px);transition:opacity .35s ease,transform .35s ease}' +
    '#gt-cookies.gt-visivel{opacity:1;transform:none}' +
    '#gt-cookies h2{margin:0 0 6px;font-size:17px;font-weight:600}' +
    '#gt-cookies p{margin:0 0 14px;color:#c9c6d6}' +
    '#gt-cookies a{color:#c4b5fd}' +
    '#gt-cookies .gt-botoes{display:flex;flex-wrap:wrap;gap:8px}' +
    '#gt-cookies button{font:inherit;font-weight:600;border-radius:12px;padding:10px 16px;cursor:pointer;border:1px solid #3a3a48;background:transparent;color:#e9e7f2}' +
    '#gt-cookies button:hover{background:#2a2a35}' +
    '#gt-cookies button.gt-aceitar{background:#8B6BFF;border-color:#8B6BFF;color:#fff}' +
    '#gt-cookies button.gt-aceitar:hover{background:#7c4ee6}' +
    '#gt-cookies button:focus-visible,#gt-cookies input:focus-visible{outline:2px solid #FF6FA3;outline-offset:2px}' +
    '#gt-cookies .gt-opcoes{display:none;margin:0 0 14px;padding:12px 14px;background:#16161c;border-radius:14px}' +
    '#gt-cookies.gt-detalhes .gt-opcoes{display:block}' +
    '#gt-cookies label{display:flex;gap:10px;align-items:flex-start;padding:6px 0}' +
    '#gt-cookies label small{display:block;color:#a6a3b8;font-size:13px}' +
    '#gt-cookies input{margin-top:5px;accent-color:#8B6BFF;width:18px;height:18px}' +
    '@media (max-width:520px){#gt-cookies{left:10px;right:10px;bottom:10px;padding:18px}#gt-cookies button{flex:1 1 auto}}' +
    '@media (prefers-reduced-motion:reduce){#gt-cookies{transition:none}}';

  var painel, focoAnterior;

  function montar() {
    if (painel) return painel;
    var estilo = document.createElement('style');
    estilo.textContent = css;
    document.head.appendChild(estilo);

    painel = document.createElement('div');
    painel.id = 'gt-cookies';
    painel.setAttribute('role', 'dialog');
    painel.setAttribute('aria-labelledby', 'gt-cookies-titulo');
    painel.setAttribute('aria-describedby', 'gt-cookies-texto');
    painel.innerHTML =
      '<h2 id="gt-cookies-titulo">🍪 Cookies no GaleraTalkapp</h2>' +
      '<p id="gt-cookies-texto">Usamos cookies essenciais pra manter você conectado e lembrar suas configurações. ' +
      'Com sua permissão, também contamos visitas ao site, sem anúncios. ' +
      '<a href="/privacidade">Política de Privacidade</a></p>' +
      '<div class="gt-opcoes" id="gt-cookies-opcoes">' +
        '<label><input type="checkbox" checked disabled> <span>Essenciais<small>Sempre ativos. O app não funciona sem eles.</small></span></label>' +
        '<label><input type="checkbox" id="gt-cookies-estat"> <span>Estatísticas<small>Contagem geral de visitas ao site.</small></span></label>' +
      '</div>' +
      '<div class="gt-botoes">' +
        '<button type="button" class="gt-aceitar" data-acao="aceitar">Aceitar todos</button>' +
        '<button type="button" data-acao="recusar">Só essenciais</button>' +
        '<button type="button" data-acao="detalhes" aria-expanded="false" aria-controls="gt-cookies-opcoes">Personalizar</button>' +
      '</div>';
    document.body.appendChild(painel);

    painel.addEventListener('click', function (e) {
      var b = e.target.closest('button[data-acao]');
      if (!b) return;
      var acao = b.getAttribute('data-acao');
      if (acao === 'aceitar') { salvar(true); fechar(); }
      else if (acao === 'recusar') { salvar(false); fechar(); }
      else if (acao === 'salvar') { salvar(document.getElementById('gt-cookies-estat').checked); fechar(); }
      else if (acao === 'detalhes') {
        painel.classList.add('gt-detalhes');
        b.setAttribute('aria-expanded', 'true');
        b.textContent = 'Salvar escolha';
        b.setAttribute('data-acao', 'salvar');
        document.getElementById('gt-cookies-estat').focus();
      }
    });
    painel.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && ler()) fechar();
    });
    return painel;
  }

  function abrir(comDetalhes) {
    montar();
    var atual = ler();
    document.getElementById('gt-cookies-estat').checked = !!(atual && atual.estatisticas);
    var b = painel.querySelector('[data-acao="detalhes"],[data-acao="salvar"]');
    if (comDetalhes) {
      painel.classList.add('gt-detalhes');
      b.setAttribute('data-acao', 'salvar'); b.textContent = 'Salvar escolha'; b.setAttribute('aria-expanded', 'true');
    }
    focoAnterior = document.activeElement;
    painel.style.display = '';
    requestAnimationFrame(function () { painel.classList.add('gt-visivel'); });
    setTimeout(function () { (painel.querySelector('.gt-aceitar') || painel).focus(); }, 50);
  }

  function fechar() {
    if (!painel) return;
    painel.classList.remove('gt-visivel', 'gt-detalhes');
    var b = painel.querySelector('[data-acao="salvar"]');
    if (b) { b.setAttribute('data-acao', 'detalhes'); b.textContent = 'Personalizar'; b.setAttribute('aria-expanded', 'false'); }
    setTimeout(function () { painel.style.display = 'none'; }, 350);
    if (focoAnterior && focoAnterior.focus) focoAnterior.focus();
  }

  window.GaleraCookies = {
    escolha: ler,
    permitido: function (cat) { var v = ler(); return !!(v && v[cat]); },
    quandoPermitido: function (cat, fn) {
      if (this.permitido(cat)) fn(); else if (callbacks[cat]) callbacks[cat].push(fn);
    },
    abrirPreferencias: function () { abrir(true); }
  };

  document.addEventListener('click', function (e) {
    var gatilho = e.target.closest('[data-abrir-cookies]');
    if (gatilho) { e.preventDefault(); abrir(true); }
  });

  function iniciar() { if (!ler()) abrir(false); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', iniciar);
  else iniciar();
})();
