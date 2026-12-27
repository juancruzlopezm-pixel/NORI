(function () {
  'use strict';
  function ya() {
    if (N.iniciarPanel) N.iniciarPanel();
    N.iniciarWeb();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', ya);
  else ya();
})();
