/* Micro-interactions: 3D tilt on cards and shots, scroll reveal.
   Progressive enhancement - nothing here is required to read the site. */
(function () {
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var finePointer = window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  // Scroll reveal
  if (!reduce && 'IntersectionObserver' in window) {
    var revealEls = document.querySelectorAll(
      'section .card, section .shot, section .step, section .chips, section .table-scroll, section .cta-band, section .versus, section .trust'
    );
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('in');
          io.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });

    revealEls.forEach(function (el, i) {
      // Stagger elements that share a parent a little.
      el.style.transitionDelay = ((i % 4) * 55) + 'ms';
      el.classList.add('reveal');
      io.observe(el);
    });
  }

  // Pointer tilt
  if (!reduce && finePointer) {
    var tiltEls = document.querySelectorAll('.card, .shot');
    tiltEls.forEach(function (el) {
      if (el.querySelector('video, table')) return; // don't tilt things you interact with
      el.classList.add('tilt');
      var raf = 0;
      el.addEventListener('pointermove', function (e) {
        var r = el.getBoundingClientRect();
        var nx = (e.clientX - r.left) / r.width - 0.5;
        var ny = (e.clientY - r.top) / r.height - 0.5;
        if (raf) cancelAnimationFrame(raf);
        raf = requestAnimationFrame(function () {
          el.style.setProperty('--ry', (nx * 7).toFixed(2) + 'deg');
          el.style.setProperty('--rx', (-ny * 7).toFixed(2) + 'deg');
        });
      }, { passive: true });
      el.addEventListener('pointerleave', function () {
        el.style.setProperty('--rx', '0deg');
        el.style.setProperty('--ry', '0deg');
      });
    });
  }
})();
