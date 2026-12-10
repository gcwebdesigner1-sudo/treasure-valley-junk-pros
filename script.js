(function () {
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var nav = document.getElementById('nav');
  var hero = document.querySelector('.hero');
  var dock = document.getElementById('dock');
  var quote = document.getElementById('quote');
  var crewPhoto = document.querySelector('.crew-photo');
  var ticking = false;
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }

  /* active tab */
  var tabLinks = Array.prototype.slice.call(document.querySelectorAll('#tabs a'));
  var tabList = document.getElementById('tabs');
  var tabIO = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (!e.isIntersecting) return;
      tabLinks.forEach(function (a) {
        var on = a.getAttribute('href') === '#' + e.target.id;
        a.classList.toggle('active', on);
        if (on && window.innerWidth <= 1120) tabList.scrollTo({ left: a.offsetLeft - 16, behavior: reduce ? 'auto' : 'smooth' });
      });
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  tabLinks.forEach(function (a) { var s = document.querySelector(a.getAttribute('href')); if (s) tabIO.observe(s); });

  /* services: sticky photo follows the row in the middle of the screen */
  var stageImgs = document.querySelectorAll('.svc-stage img');
  var svcs = document.querySelectorAll('.svc');
  var svcIO = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (!e.isIntersecting) return;
      var key = e.target.getAttribute('data-key');
      svcs.forEach(function (s) { s.classList.toggle('is-active', s === e.target); });
      stageImgs.forEach(function (img) { img.classList.toggle('on', img.getAttribute('data-key') === key); });
    });
  }, { rootMargin: '-48% 0px -48% 0px' });
  svcs.forEach(function (s) { svcIO.observe(s); });
  if (svcs[0]) svcs[0].classList.add('is-active');

  /* before / after: scroll wipes the junk away until someone grabs the handle */
  var JOBS = {
    ramp: ['ramp', 'Covered alley and basement ramp, packed with rotted wood and trash. Cleared and swept.'],
    hottub: ['hottub', 'Old hot tub on a backyard patio. Cut out, hauled off, slab left clean.'],
    moveout: ['moveout', 'Move-out pile in a Meridian driveway: mattress, appliances, carpet. Gone in one trip.'],
    brush: ['brush', 'Brush and limb pile off a driveway. Raked and swept when we left.']
  };
  var frame = document.getElementById('ba-frame');
  var before = document.getElementById('ba-before');
  var after = document.getElementById('ba-after');
  var range = document.getElementById('ba-range');
  var cap = document.getElementById('ba-caption');
  var jobBtns = document.querySelectorAll('.ba-chips button');
  var touched = false;
  function setX(v) { v = clamp(v, 0, 100); frame.style.setProperty('--x', v + '%'); range.value = Math.round(v); }
  range.addEventListener('input', function () { touched = true; setX(+range.value); });
  jobBtns.forEach(function (b) {
    b.addEventListener('click', function () {
      var j = JOBS[b.getAttribute('data-job')];
      before.src = 'assets/' + j[0] + '-before.webp';
      after.src = 'assets/' + j[0] + '-after.webp';
      before.alt = 'Before: ' + j[1].split('.')[0].toLowerCase();
      after.alt = 'After: the same spot cleared';
      cap.textContent = j[1];
      jobBtns.forEach(function (o) { o.setAttribute('aria-pressed', String(o === b)); });
      touched = true;
      setX(100);
      if (!reduce) { var s = 100; (function step() { s -= 3; setX(Math.max(s, 50)); if (s > 50) requestAnimationFrame(step); })(); } else setX(50);
    });
  });
  function baScroll() {
    if (touched || reduce) return;
    var r = frame.getBoundingClientRect(), h = window.innerHeight;
    // starts wiping once the frame is fully in view and finishes a screen later
    var t = clamp((h * 0.85 - r.top) / (h * 0.9), 0, 1);
    setX(100 - t * 92);
  }
  setX(reduce ? 50 : 100);

  /* pricing: the trailer fills to the load you pick */
  var fill = document.getElementById('fill');
  var label = document.getElementById('fill-label');
  var pnum = document.getElementById('price-num');
  var pfrom = document.getElementById('price-from');
  var pnote = document.getElementById('price-note');
  var pBtns = document.querySelectorAll('.price-chips button');
  function setLoad(b) {
    var f = +b.getAttribute('data-fill'), H = 156, top = 40 + H;
    fill.setAttribute('y', top - H * f);
    fill.setAttribute('height', H * f);
    label.textContent = b.textContent.replace(' load', '').replace('Single item', '1 item').replace('Full', 'Full');
    label.setAttribute('y', f > 0.45 ? 196 - H * f / 2 + 14 : 196 - H * f - 16);
    pnum.textContent = b.getAttribute('data-price');
    pfrom.textContent = b.getAttribute('data-from');
    pnote.textContent = b.getAttribute('data-note');
    pBtns.forEach(function (o) { o.setAttribute('aria-pressed', String(o === b)); });
  }
  pBtns.forEach(function (b) { b.addEventListener('click', function () { setLoad(b); }); });
  setLoad(pBtns[2]);

  /* quote form composes a text message so photos can go with it */
  document.getElementById('quote-form').addEventListener('submit', function (e) {
    e.preventDefault();
    var f = e.target;
    var body = 'Hi, this is ' + f.name.value + ' in ' + f.city.value + '. Free quote please: ' + f.job.value + '. ' + (f.details.value || '') + ' (photos attached)';
    window.location.href = 'sms:+12089064205?&body=' + encodeURIComponent(body);
  });

  function onScroll() {
    var y = window.scrollY, h = window.innerHeight;
    if (!reduce) hero.style.setProperty('--p', clamp(y / h, 0, 1).toFixed(4));
    nav.classList.toggle('solid', y > h * 0.6);
    if (y < h * 0.4) { tabLinks.forEach(function (a) { a.classList.remove('active'); }); if (tabList.scrollLeft > 0) tabList.scrollLeft = 0; }
    dock.classList.toggle('show', y > h * 0.75 && quote.getBoundingClientRect().top > h * 0.8);
    if (!reduce && crewPhoto) {
      var r = crewPhoto.getBoundingClientRect();
      crewPhoto.style.setProperty('--mp', (clamp((h - r.top) / (h + r.height), 0, 1) * 2 - 1).toFixed(3));
    }
    baScroll();
    ticking = false;
  }
  window.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });

  /* light reveal on a few blocks only */
  if (!reduce && 'IntersectionObserver' in window) {
    var rvEls = document.querySelectorAll('.services-intro, .quotes blockquote, .rating, .crew-copy, .quote-call, .quote-form');
    var rvIO = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); rvIO.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -12% 0px' });
    rvEls.forEach(function (el) { el.classList.add('rv'); rvIO.observe(el); });
  }
  onScroll();
})();
