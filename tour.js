// Tabbed screenshot tour
(function () {
    var tour = document.querySelector('.tour'); if (!tour) return;
    var tabs = tour.querySelectorAll('.tour-tabs button'), panels = tour.querySelectorAll('.tour-panel');
    tabs.forEach(function (t, i) {
        t.addEventListener('click', function () {
            tabs.forEach(function (x, j) { x.setAttribute('aria-selected', i === j); panels[j].classList.toggle('on', i === j); });
        });
    });
})();
