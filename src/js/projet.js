/* ==========================================================================
   Vertical Films — Page projet (template CMS « Projets »)
   Chargé en `defer` dans le footer de la page via jsDelivr : dist/projet.min.js
   Dépend de l'API Vimeo Player (chargée en `defer` dans le footer du site).
   ========================================================================== */
(function () {
  'use strict';

  /* ---------- 1. Titre : les « <br> » saisis dans le CMS deviennent de vrais retours à la ligne ---------- */
  document.querySelectorAll('.h1-project').forEach(function (el) {
    el.innerHTML = el.innerHTML.replace(/&lt;br&gt;|&lt;br\s*\/&gt;/gi, '<br>');
  });

  /* ---------- 2. Boutons lecture des vidéos Vimeo ---------- */
  if (window.Vimeo && window.Vimeo.Player) {
    var players = [
      { buttonId: 'btnPlay', iframe: '.main-video' },
      { buttonId: 'btnPlay2', iframe: '.main-video2' },
      { buttonId: 'btnPlay3', iframe: '.main-video3' }
    ]
      .map(function (config) {
        var iframe = document.querySelector(config.iframe);
        return iframe ? { player: new window.Vimeo.Player(iframe), buttonId: config.buttonId } : null;
      })
      .filter(Boolean);

    players.forEach(function (entry) {
      var button = document.getElementById(entry.buttonId);
      if (!button) return;

      button.addEventListener('click', function () {
        // Une seule vidéo à la fois
        players.forEach(function (other) { other.player.pause().catch(function () {}); });

        // Lecture lancée en muet (sinon bloquée par les navigateurs), puis son rétabli
        entry.player.setMuted(true).catch(function () {});
        entry.player.play().then(function () {
          setTimeout(function () { entry.player.setMuted(false).catch(function () {}); }, 300);
        }).catch(function (error) { console.error('Erreur lecture vidéo :', error); });
      });
    });
  } else {
    console.error("L'API Vimeo n'est pas chargée.");
  }

  /* ---------- 3. Tablettes : bouton lecture toujours visible ---------- */
  var ua = navigator.userAgent.toLowerCase();
  var isIpad = ua.indexOf('ipad') !== -1 || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  var isAndroidTablet = ua.indexOf('android') !== -1 && ua.indexOf('mobile') === -1;
  var isTabletWidth = window.innerWidth >= 600 && window.innerWidth <= 1024;

  if (isIpad || isAndroidTablet || isTabletWidth) {
    document.querySelectorAll('.play-wrapper-single-proj-hor').forEach(function (el) {
      el.classList.add('is-tablet-visible');
    });
  }
})();
