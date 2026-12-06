/*
  Sancta Mater Dei · vídeos decorativos de fundo (poeira dourada, tecido estrelado).
  São só ambiente: sem som, sem texto, sem figuras sagradas. Sem JavaScript, com movimento reduzido,
  com "Ler sem animações" ou com economia de dados, fica o quadro estático (poster) e nenhum vídeo é baixado.
*/
(function () {
  'use strict';
  var root = document.documentElement;
  var videos = [].slice.call(document.querySelectorAll('video[data-fundo]'));
  if (!videos.length) return;
  var reduzido = matchMedia('(prefers-reduced-motion: reduce)');
  var conn = navigator.connection || {};
  var leve = !!conn.saveData || /(^|-)2g$/.test(conn.effectiveType || '');

  function permitido() { return !leve && !reduzido.matches && !root.classList.contains('sem-movimento'); }

  function carrega(v) {
    if (v.dataset.pronto) return;
    v.dataset.pronto = '1';
    [['data-webm', 'video/webm; codecs=vp9'], ['data-mp4', 'video/mp4']].forEach(function (par) {
      var s = document.createElement('source');
      s.src = v.getAttribute(par[0]);
      s.type = par[1];
      v.appendChild(s);
    });
    v.addEventListener('playing', function () { v.classList.add('is-on'); }, { once: true });
    v.addEventListener('ended', function () { v.dataset.fim = '1'; });
    v.load();
  }

  function toca(v) {
    if (!permitido() || v.dataset.fim) return;
    carrega(v);
    var p = v.play();
    if (p && p.catch) p.catch(function () {});
  }

  var io = 'IntersectionObserver' in window ? new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      var v = e.target;
      v.dataset.visivel = e.isIntersecting ? '1' : '';
      if (e.isIntersecting) toca(v); else v.pause();
    });
  }, { rootMargin: '10% 0px' }) : null;

  videos.forEach(function (v) { if (io) io.observe(v); else toca(v); });

  /* reage ao botão "Ler sem animações" e à preferência do sistema */
  function sincroniza() {
    videos.forEach(function (v) {
      if (!permitido()) { v.pause(); v.classList.remove('is-on'); } else if (v.dataset.visivel || !io) toca(v);
    });
  }
  new MutationObserver(sincroniza).observe(root, { attributes: true, attributeFilter: ['class'] });
  if (reduzido.addEventListener) reduzido.addEventListener('change', sincroniza);
  document.addEventListener('visibilitychange', function () { if (document.hidden) videos.forEach(function (v) { v.pause(); }); else sincroniza(); });
})();

/* halo de vela no manto estrelado: segue o ponteiro, só com mouse e sem movimento reduzido */
(function () {
  'use strict';
  var manto = document.querySelector('.f-manto');
  if (!manto || !matchMedia('(hover: hover) and (pointer: fine)').matches || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var raf = 0, x = 0, y = 0;
  function pinta() { raf = 0; manto.style.setProperty('--hx', x + 'px'); manto.style.setProperty('--hy', y + 'px'); }
  manto.addEventListener('pointermove', function (e) {
    var r = manto.getBoundingClientRect();
    x = e.clientX - r.left; y = e.clientY - r.top;
    manto.classList.add('f-halo');
    if (!raf) raf = requestAnimationFrame(pinta);
  }, { passive: true });
  manto.addEventListener('pointerleave', function () { manto.classList.remove('f-halo'); });
})();
