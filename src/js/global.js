/* ==========================================================================
   Vertical Films — JS global (toutes les pages)
   Chargé en `defer` dans le footer du site via jsDelivr : dist/global.min.js

   Dépend du jQuery fourni par Webflow (aucun second jQuery n'est chargé).
   Les librairies lourdes (Fancybox, Swiper, Finsweet) ne sont téléchargées
   que sur les pages qui contiennent réellement les éléments concernés.
   ========================================================================== */
(function () {
  'use strict';

  var $ = window.jQuery;
  var CDN = 'https://cdn.jsdelivr.net/';

  function has(selector) {
    return !!document.querySelector(selector);
  }

  function loadScript(src) {
    return new Promise(function (resolve, reject) {
      var s = document.createElement('script');
      s.src = src;
      s.onload = resolve;
      s.onerror = reject;
      document.head.appendChild(s);
    });
  }

  function loadStyle(href) {
    return new Promise(function (resolve) {
      var l = document.createElement('link');
      l.rel = 'stylesheet';
      l.href = href;
      l.onload = resolve;
      l.onerror = resolve;
      document.head.appendChild(l);
    });
  }

  /* ---------- 1. Transition de page ---------- */
  if ($) {
    var INTRO_MS = 200;
    var EXIT_MS = 100;
    var EXCLUDED_CLASS = 'no-transition';
    var $trigger = $('.transition-trigger');
    var $body = $('body');

    // À l'arrivée sur la page
    if ($trigger.length) {
      $trigger.click();
      $body.addClass('no-scroll-transition');
      setTimeout(function () { $body.removeClass('no-scroll-transition'); }, INTRO_MS);
    }

    // Au clic sur un lien interne
    $('a').on('click', function (e) {
      // Ctrl/Cmd/Maj + clic ou clic molette : on laisse le navigateur ouvrir un nouvel onglet
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.which > 1) return;

      var $link = $(this);
      var href = $link.attr('href');
      if (
        href &&
        $trigger.length &&
        $link.prop('hostname') === window.location.host &&
        href.indexOf('#') === -1 &&
        !$link.hasClass(EXCLUDED_CLASS) &&
        $link.attr('target') !== '_blank'
      ) {
        e.preventDefault();
        $body.addClass('no-scroll-transition');
        $trigger.click();
        setTimeout(function () { window.location = href; }, EXIT_MS);
      }
    });

    // Retour arrière (page restaurée depuis le cache du navigateur)
    window.onpageshow = function (event) {
      if (event.persisted) window.location.reload();
    };

    // On masque la transition si la largeur de fenêtre change
    setTimeout(function () {
      $(window).on('resize', function () {
        setTimeout(function () { $('.transition').css('display', 'none'); }, 50);
      });
    }, INTRO_MS);
  }

  /* ---------- 2. Fancybox (uniquement s'il y a des .lightbox-link) ---------- */
  if ($ && has('.lightbox-link')) {
    var FANCYBOX = CDN + 'gh/fancyapps/fancybox@3.5.7/dist/jquery.fancybox.min';
    loadStyle(FANCYBOX + '.css');
    loadScript(FANCYBOX + '.js').then(function () {
      // Légende et image source reprises de l'image contenue dans le lien
      $('.lightbox-link').each(function () {
        var $img = $(this).find('img');
        $(this).attr({
          'data-fancybox': 'gallery',
          href: $img.attr('src'),
          'data-caption': $img.attr('alt')
        });
      });

      // Options : https://fancyapps.com/fancybox/3/
      $('.lightbox-link').fancybox({
        loop: true,
        arrows: true,
        infobar: true,
        thumbs: { autoStart: false },
        mobile: { thumbs: { autoStart: false }, arrows: false },
        buttons: ['share', 'slideShow', 'fullScreen', 'download', 'thumbs', 'close'],
        animationEffect: 'zoom',
        transitionEffect: 'fade',
        // Au clic sur l'image : image suivante plutôt que zoom
        clickContent: function (current) {
          return current.type === 'image' ? 'next' : false;
        }
      });
    });
  }

  /* ---------- 3. Swiper (uniquement s'il y a un carrousel) ---------- */
  if (has('#basic-swiper, .trusted-by-swiper')) {
    Promise.all([
      loadStyle(CDN + 'npm/swiper@10/swiper-bundle.min.css'),
      loadScript(CDN + 'npm/swiper@8/swiper-bundle.min.js')
    ]).then(function () {
      var Swiper = window.Swiper;

      if (has('#basic-swiper')) {
        new Swiper('#basic-swiper', {
          slidesPerView: 4.5,
          slidesPerGroup: 1,
          grabCursor: true,
          a11y: false,
          spaceBetween: 28,
          allowTouchMove: true,
          navigation: { nextEl: '#right-button', prevEl: '#left-button' },
          breakpoints: {
            0: { slidesPerView: 1.2, slidesPerGroup: 1, spaceBetween: 28 },   // mobile portrait
            480: { slidesPerView: 1.5, slidesPerGroup: 1, spaceBetween: 28 }, // mobile paysage
            767: { slidesPerView: 3.2, slidesPerGroup: 1, spaceBetween: 28 }, // tablette
            992: { slidesPerView: 4, slidesPerGroup: 1, spaceBetween: 28 }    // desktop
          }
        });
      }

      if (has('.trusted-by-swiper')) {
        new Swiper('.trusted-by-swiper', {
          spaceBetween: 40,
          grabCursor: true,
          a11y: false,
          freeMode: true,
          speed: 3500,
          loop: true,
          slidesPerView: 'auto',
          autoplay: { delay: 0, disableOnInteraction: false },
          breakpoints: {
            0: { spaceBetween: 0 },
            480: { spaceBetween: 0 },
            767: { spaceBetween: 0 },
            992: { spaceBetween: 40 }
          }
        });
      }
    });
  }

  /* ---------- 4. Attributes by Finsweet (à la demande) ---------- */
  if (has('[fs-cmsselect-element]')) {
    loadScript(CDN + 'npm/@finsweet/attributes-cmsselect@1/cmsselect.js');
  }
  if (has('[fs-copyclip-element]')) {
    loadScript(CDN + 'npm/@finsweet/attributes-copyclip@1/copyclip.js');
  }

  /* ---------- 5. Hotjar (site 3892485) ---------- */
  (function (h, o, t, j, a, r) {
    h.hj = h.hj || function () { (h.hj.q = h.hj.q || []).push(arguments); };
    h._hjSettings = { hjid: 3892485, hjsv: 6 };
    a = o.getElementsByTagName('head')[0];
    r = o.createElement('script');
    r.async = 1;
    r.src = t + h._hjSettings.hjid + j + h._hjSettings.hjsv;
    a.appendChild(r);
  })(window, document, 'https://static.hotjar.com/c/hotjar-', '.js?sv=');
})();
