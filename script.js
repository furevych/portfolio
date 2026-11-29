// Small dependency-free image lightbox for .gallery links
(function () {
    var links = Array.prototype.slice.call(document.querySelectorAll('.gallery a'));
    if (!links.length) return;
    var box = document.createElement('div');
    box.className = 'lightbox';
    box.innerHTML = '<button class="lb-close" aria-label="Close">&times;</button>' +
        '<button class="lb-prev" aria-label="Previous image">&#8249;</button>' +
        '<img alt="">' +
        '<button class="lb-next" aria-label="Next image">&#8250;</button>';
    document.body.appendChild(box);
    var img = box.querySelector('img');
    var group = [], index = 0;
    function show(i) {
        index = (i + group.length) % group.length;
        img.src = group[index].href;
        img.alt = group[index].querySelector('img').alt;
    }
    function open(link) {
        group = Array.prototype.slice.call(link.parentNode.querySelectorAll('a'));
        show(group.indexOf(link));
        box.classList.add('open');
    }
    function close() { box.classList.remove('open'); img.removeAttribute('src'); }
    links.forEach(function (a) {
        a.addEventListener('click', function (e) { e.preventDefault(); open(a); });
    });
    box.addEventListener('click', function (e) {
        if (e.target === box || e.target.classList.contains('lb-close')) close();
        else if (e.target.classList.contains('lb-prev')) show(index - 1);
        else if (e.target.classList.contains('lb-next')) show(index + 1);
    });
    document.addEventListener('keydown', function (e) {
        if (!box.classList.contains('open')) return;
        if (e.key === 'Escape') close();
        else if (e.key === 'ArrowLeft') show(index - 1);
        else if (e.key === 'ArrowRight') show(index + 1);
    });
})();
