/* ==========================================================================
   Vertical Films — Accueil
   Chargé en `defer` dans le footer de la page via jsDelivr : dist/home.min.js
   ========================================================================== */
(function () {
  'use strict';

  var $ = window.jQuery;

  /* ---------- 1. Loader : on prévient quand il a disparu ---------- */
  var loader = document.getElementById('loader');

  function whenLoaderHidden(callback) {
    var observer = new MutationObserver(function (mutations) {
      for (var i = 0; i < mutations.length; i++) {
        if (
          mutations[i].attributeName === 'style' &&
          window.getComputedStyle(loader).display === 'none'
        ) {
          observer.disconnect();
          callback();
          return;
        }
      }
    });
    observer.observe(loader, { attributes: true });
  }

  /* ---------- 2. Rechargement au passage d'un breakpoint ---------- */
  var lastWidth = window.innerWidth;
  window.addEventListener('resize', function () {
    var width = window.innerWidth;
    var crossed = function (limit) {
      return (lastWidth > limit && width <= limit) || (lastWidth <= limit && width > limit);
    };
    if (crossed(991) || crossed(768)) location.reload();
    lastWidth = width;
  });

  /* ---------- 3. Vidéo du héro : on ne charge que la version utile ---------- */
  var desktopVideo = document.getElementById('bg-video');
  var mobileVideo = document.getElementById('mobileVideo');
  var isMobile = window.innerWidth <= 768;
  var keep = isMobile ? mobileVideo : desktopVideo;
  var drop = isMobile ? desktopVideo : mobileVideo;

  if (drop) drop.remove();
  if (keep) {
    var source = keep.querySelector('source');
    if (source && source.getAttribute('data-src')) {
      source.setAttribute('src', source.getAttribute('data-src'));
      keep.load();
    }
  }

  /* ---------- 4. Showreel (pop-up) ---------- */
  var reels = [
    { video: 'bunnyVideo', play: 'btnPlay', pause: 'btnPause' },
    { video: 'bunnyVideo2', play: 'btnPlay2', pause: 'btnPause2' }
  ];
  reels.forEach(function (reel) {
    var video = document.getElementById(reel.video);
    var play = document.getElementById(reel.play);
    var pause = document.getElementById(reel.pause);
    if (video) video.volume = 0.5;
    if (play) play.addEventListener('click', function () { if (video) video.play(); });
    if (pause) pause.addEventListener('click', function () {
      if (video) { video.pause(); video.currentTime = 0; }
    });
  });

  /* ---------- 5. Chargement différé des vidéos ---------- */
  function lazy(elements, onVisible) {
    if (!('IntersectionObserver' in window)) {
      elements.forEach(onVisible);
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          onVisible(entry.target);
          io.unobserve(entry.target);
        }
      });
    }, { rootMargin: '600px 0px', threshold: 0 });
    elements.forEach(function (el) { io.observe(el); });
  }

  // <video class="lazy-script" data-src="…">
  lazy(Array.prototype.slice.call(document.querySelectorAll('.lazy-script')), function (video) {
    var src = video.getAttribute('data-src');
    if (src) video.setAttribute('src', src);
  });

  // Iframes dans .bg-video-home-2 : <iframe data-src="…">
  lazy(Array.prototype.slice.call(document.querySelectorAll('.bg-video-home-2')), function (box) {
    var iframe = box.querySelector('iframe');
    var src = iframe && iframe.getAttribute('data-src');
    if (src) iframe.setAttribute('src', src);
  });

  /* ---------- 6. Scroll automatique vers #scrollanchor ----------
     Déclenché une seule fois, dès que la personne a scrollé de 10 px,
     et seulement après la disparition du loader. */
  function enableAutoScroll() {
    if (!$) return;
    var $anchor = $('#scrollanchor');
    var done = false;

    // Courbe « easeInOutCubic » (évite de charger jQuery UI / jQuery Easing)
    if (!$.easing.easeInOutCubic) {
      $.easing.easeInOutCubic = function (x) {
        return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
      };
    }

    $(window).on('scroll', function () {
      if (done || !$anchor.length || $(window).scrollTop() <= 10) return;
      done = true;
      $('html, body').animate(
        { scrollTop: $anchor.offset().top + 10 },
        { duration: 1000, easing: 'easeInOutCubic' }
      );
    });
  }

  if (loader) {
    whenLoaderHidden(function () {
      document.body.classList.remove('noscroll');
      enableAutoScroll();
    });
  } else {
    enableAutoScroll();
  }
})();
