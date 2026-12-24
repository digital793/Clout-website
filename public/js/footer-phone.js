/* Phone footer: keeps the logo centred while it spins on its own, and the logo + "cloutgency"
   centred together as the word appears. The spin, size and reveal come from webflow.js (a-353). */
(function () {
  var phone = window.matchMedia('(max-width: 479px)');
  var footer = document.querySelector('.footer_v2');
  if (!footer || !('IntersectionObserver' in window)) return;
  var row = footer.querySelector('.footer_v2_logo_content_wraper');
  var logo = footer.querySelector('.footer_v2_logo');
  var word = footer.querySelector('.footer_v2_logo_content');
  var cover = footer.querySelector('.logo_content_bg_hidder');
  if (!row || !logo || !word || !cover) return;
  var visible = false;

  function place() {
    if (!visible) return;
    if (phone.matches) {
      var hidden = new DOMMatrixReadOnly(getComputedStyle(cover).transform).a;
      var shown = Math.min(1, Math.max(0, 1 - hidden));
      var gap = parseFloat(getComputedStyle(logo.parentElement).columnGap) || 0;
      var width = logo.offsetWidth + (gap + word.offsetWidth) * shown;
      row.style.transform = 'translateX(' + ((footer.clientWidth - width) / 2 - row.offsetLeft).toFixed(1) + 'px)';
    } else {
      row.style.transform = '';
    }
    requestAnimationFrame(place);
  }

  new IntersectionObserver(function (entries) {
    var now = entries[0].isIntersecting;
    if (now && !visible) { visible = true; place(); }
    visible = now;
  }, { rootMargin: '300px' }).observe(footer);
})();
