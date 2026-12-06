/*
  Sancta Mater Dei · experiência de app no celular:
  1) a aba "Menu" da barra inferior abre o menu completo;
  2) tour de boas-vindas na primeira visita (e quando o leitor pedir de novo em "Ver o tour do app").
  Sem dados pessoais: só uma marca em localStorage dizendo que o tour já foi visto.
*/
(function () {
  'use strict';
  var doc = document, root = doc.documentElement;
  var CHAVE = 'smd-tour-v1';
  var celular = matchMedia('(max-width: 47.99rem)');

  /* ---------- aba "Menu" ---------- */
  var abaMenu = doc.querySelector('[data-aba-menu]');
  if (abaMenu) {
    abaMenu.addEventListener('click', function () {
      var det = doc.querySelector('.menu__det');
      if (!det) return;
      det.open = true;
      window.scrollTo({ top: 0, behavior: root.classList.contains('sem-movimento') ? 'auto' : 'smooth' });
      var sm = det.querySelector('summary');
      if (sm) setTimeout(function () { sm.focus({ preventScroll: true }); }, 250);
    });
  }

  /* ---------- tour ---------- */
  var bruto = doc.getElementById('tour-dados');
  if (!bruto) return;
  var D;
  try { D = JSON.parse(bruto.textContent); } catch (e) { return; }
  var passos = D.passos, R = D.rot;

  function viu() { try { return !!localStorage.getItem(CHAVE); } catch (e) { return true; } }
  function marca() { try { localStorage.setItem(CHAVE, '1'); } catch (e) { /* ignora */ } }

  var el = null, i = 0, ativos = [], antes = null;

  function visivel(alvo) {
    if (!alvo) return true;
    var n = doc.querySelector(alvo);
    if (!n) return false;
    var r = n.getBoundingClientRect();
    return r.width > 0 && r.height > 0;
  }

  function monta() {
    el = doc.createElement('div');
    el.className = 'tour';
    el.setAttribute('role', 'dialog');
    el.setAttribute('aria-modal', 'true');
    el.setAttribute('aria-labelledby', 'tour-t');
    el.innerHTML =
      '<div class="tour__foco" aria-hidden="true"></div>' +
      '<div class="tour__cartao" tabindex="-1">' +
        '<p class="tour__passo" aria-live="polite"></p>' +
        '<h2 class="tour__t" id="tour-t"></h2>' +
        '<p class="tour__x"></p>' +
        '<a class="tour__link" hidden></a>' +
        '<div class="tour__pontos" aria-hidden="true"></div>' +
        '<div class="tour__acoes">' +
          '<button type="button" class="tour__btn tour__btn--fio" data-t="pular"></button>' +
          '<span class="tour__espaco"></span>' +
          '<button type="button" class="tour__btn tour__btn--fio" data-t="voltar"></button>' +
          '<button type="button" class="tour__btn tour__btn--ouro" data-t="proximo"></button>' +
        '</div>' +
      '</div>';
    doc.body.appendChild(el);
    el.addEventListener('click', function (e) {
      var b = e.target.closest('[data-t]');
      if (!b) return;
      var a = b.getAttribute('data-t');
      if (a === 'pular') fecha();
      else if (a === 'voltar') vai(i - 1);
      else if (a === 'proximo') (i >= ativos.length - 1 ? fecha() : vai(i + 1));
    });
    el.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') { e.preventDefault(); fecha(); return; }
      if (e.key !== 'Tab') return;
      var f = [].slice.call(el.querySelectorAll('button, a[href]')).filter(function (n) { return !n.hidden && n.offsetParent !== null; });
      if (!f.length) return;
      var pri = f[0], ult = f[f.length - 1];
      if (e.shiftKey && doc.activeElement === pri) { e.preventDefault(); ult.focus(); }
      else if (!e.shiftKey && doc.activeElement === ult) { e.preventDefault(); pri.focus(); }
    });
  }

  function foco(alvo) {
    var f = el.querySelector('.tour__foco');
    var n = alvo ? doc.querySelector(alvo) : null;
    if (!n) { f.style.cssText = 'left:50%;top:38%;width:0;height:0;'; el.classList.add('tour--centro'); return; }
    el.classList.remove('tour--centro');
    var r = n.getBoundingClientRect(), p = 6;
    f.style.left = (r.left - p) + 'px'; f.style.top = (r.top - p) + 'px';
    f.style.width = (r.width + p * 2) + 'px'; f.style.height = (r.height + p * 2) + 'px';
    var baixo = r.top > innerHeight / 2;
    el.classList.toggle('tour--cartao-cima', baixo);
  }

  function vai(n) {
    i = Math.max(0, Math.min(ativos.length - 1, n));
    var p = ativos[i];
    var alvo = p.alvo ? doc.querySelector(p.alvo) : null;
    if (alvo) {
      var r = alvo.getBoundingClientRect();
      var topo = !alvo.closest('.aba');
      if (topo && (r.top < 0 || r.bottom > innerHeight)) window.scrollTo(0, 0);
    }
    requestAnimationFrame(function () {
      foco(p.alvo);
      el.querySelector('.tour__passo').textContent = R.de.replace('{n}', i + 1).replace('{t}', ativos.length);
      el.querySelector('.tour__t').textContent = p.t;
      el.querySelector('.tour__x').textContent = p.x;
      var lk = el.querySelector('.tour__link');
      if (p.link) { lk.hidden = false; lk.href = p.link; lk.textContent = p.linkRot; } else { lk.hidden = true; }
      el.querySelector('[data-t="pular"]').textContent = R.pular;
      el.querySelector('[data-t="voltar"]').textContent = R.voltar;
      el.querySelector('[data-t="voltar"]').hidden = i === 0;
      el.querySelector('[data-t="proximo"]').textContent = i >= ativos.length - 1 ? R.comecar : R.proximo;
      el.querySelector('.tour__pontos').innerHTML = ativos.map(function (_, k) { return '<i' + (k === i ? ' class="on"' : '') + '></i>'; }).join('');
      var c = el.querySelector('.tour__cartao');
      c.focus({ preventScroll: true });
    });
  }

  function abre() {
    if (el) return;
    ativos = passos.filter(function (p) { return visivel(p.alvo); });
    if (!ativos.length) return;
    antes = doc.activeElement;
    var det = doc.querySelector('.menu__det');
    if (det) det.open = false;
    window.scrollTo(0, 0);
    monta();
    root.classList.add('tour-aberto');
    vai(0);
    addEventListener('resize', reposiciona);
  }
  function reposiciona() { if (el && ativos[i]) foco(ativos[i].alvo); }

  function fecha() {
    if (!el) return;
    marca();
    removeEventListener('resize', reposiciona);
    el.remove(); el = null;
    root.classList.remove('tour-aberto');
    if (antes && antes.focus) { try { antes.focus({ preventScroll: true }); } catch (e) { /* ignora */ } }
  }

  doc.addEventListener('click', function (e) {
    var b = e.target.closest('[data-tour-abrir]');
    if (!b) return;
    e.preventDefault();
    var det = doc.querySelector('.menu__det');
    if (det && celular.matches) det.open = false;
    abre();
  });

  /* primeira visita: só no celular, depois da cortina de abertura */
  if (celular.matches && !viu() && !/\/(instalar|offline)\//.test(location.pathname)) {
    var espera = root.classList.contains('cortina') ? 2300 : 900;
    setTimeout(function () { if (!viu() && celular.matches) abre(); }, espera);
  }
})();
