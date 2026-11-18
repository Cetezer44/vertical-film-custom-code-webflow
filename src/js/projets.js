/* ==========================================================================
   Vertical Films — Liste de projets (/les-projets)
   Chargé en `defer` dans le footer de la page via jsDelivr : dist/projets.min.js
   Dépend de imagesLoaded (chargé juste avant, en `defer`).
   ========================================================================== */
(function () {
  'use strict';

  /* Grille masonry en CSS Grid : chaque carte occupe le nombre de lignes
     correspondant à la hauteur réelle de son contenu. */
  function resizeItem(item) {
    var grid = document.getElementsByClassName('grid')[0];
    var content = item.querySelector('.content');
    if (!grid || !content) return;
    var style = window.getComputedStyle(grid);
    var rowHeight = parseInt(style.getPropertyValue('grid-auto-rows'), 10);
    var rowGap = parseInt(style.getPropertyValue('grid-row-gap'), 10);
    var rowSpan = Math.ceil((content.getBoundingClientRect().height + rowGap) / (rowHeight + rowGap));
    item.style.gridRowEnd = 'span ' + rowSpan;
  }

  function resizeAll() {
    var items = document.getElementsByClassName('item');
    for (var i = 0; i < items.length; i++) resizeItem(items[i]);
  }

  // Recalcule chaque carte dès que ses images sont chargées
  function watchImages() {
    if (typeof window.imagesLoaded !== 'function') return;
    var items = document.getElementsByClassName('item');
    for (var i = 0; i < items.length; i++) {
      window.imagesLoaded(items[i], function (instance) {
        if (instance && instance.elements && instance.elements[0]) resizeItem(instance.elements[0]);
      });
    }
  }

  function refresh() {
    watchImages();
    setTimeout(resizeAll, 100);
  }

  window.addEventListener('load', resizeAll);
  window.addEventListener('resize', resizeAll);
  refresh();

  // Après un changement de catégorie (filtre Finsweet), on recalcule la grille
  document.addEventListener('click', function (e) {
    if (e.target.closest && e.target.closest('.navlink-cat')) setTimeout(refresh, 100);
  });
})();
