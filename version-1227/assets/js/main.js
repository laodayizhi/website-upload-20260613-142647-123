(function () {
    var toggle = document.querySelector('[data-nav-toggle]');
    var menu = document.querySelector('[data-nav-menu]');

    if (toggle && menu) {
        toggle.addEventListener('click', function () {
            menu.classList.toggle('is-open');
        });
    }

    var slides = Array.prototype.slice.call(document.querySelectorAll('[data-hero-slide]'));
    var dots = Array.prototype.slice.call(document.querySelectorAll('[data-hero-dot]'));
    var prev = document.querySelector('[data-hero-prev]');
    var next = document.querySelector('[data-hero-next]');
    var activeIndex = 0;
    var timer = null;

    function showSlide(index) {
        if (!slides.length) {
            return;
        }

        activeIndex = (index + slides.length) % slides.length;

        slides.forEach(function (slide, slideIndex) {
            slide.classList.toggle('is-active', slideIndex === activeIndex);
        });

        dots.forEach(function (dot, dotIndex) {
            dot.classList.toggle('is-active', dotIndex === activeIndex);
        });
    }

    function startHero() {
        if (timer) {
            clearInterval(timer);
        }

        timer = setInterval(function () {
            showSlide(activeIndex + 1);
        }, 5200);
    }

    if (slides.length) {
        dots.forEach(function (dot) {
            dot.addEventListener('click', function () {
                showSlide(Number(dot.getAttribute('data-hero-dot')) || 0);
                startHero();
            });
        });

        if (prev) {
            prev.addEventListener('click', function () {
                showSlide(activeIndex - 1);
                startHero();
            });
        }

        if (next) {
            next.addEventListener('click', function () {
                showSlide(activeIndex + 1);
                startHero();
            });
        }

        startHero();
    }

    var pageSearch = document.querySelector('[data-page-search]');
    var typeFilter = document.querySelector('[data-filter-type]');
    var yearFilter = document.querySelector('[data-filter-year]');
    var cards = Array.prototype.slice.call(document.querySelectorAll('[data-movie-card]'));

    function applyPageFilters() {
        var keyword = pageSearch ? pageSearch.value.trim().toLowerCase() : '';
        var typeValue = typeFilter ? typeFilter.value.trim().toLowerCase() : '';
        var yearValue = yearFilter ? yearFilter.value.trim().toLowerCase() : '';

        cards.forEach(function (card) {
            var searchable = [
                card.getAttribute('data-title'),
                card.getAttribute('data-region'),
                card.getAttribute('data-type'),
                card.getAttribute('data-year'),
                card.getAttribute('data-genre'),
                card.getAttribute('data-tags')
            ].join(' ').toLowerCase();
            var cardType = (card.getAttribute('data-type') || '').toLowerCase();
            var cardYear = (card.getAttribute('data-year') || '').toLowerCase();
            var matchKeyword = !keyword || searchable.indexOf(keyword) !== -1;
            var matchType = !typeValue || cardType.indexOf(typeValue) !== -1;
            var matchYear = !yearValue || cardYear === yearValue;

            card.classList.toggle('is-hidden', !(matchKeyword && matchType && matchYear));
        });
    }

    [pageSearch, typeFilter, yearFilter].forEach(function (control) {
        if (control) {
            control.addEventListener('input', applyPageFilters);
            control.addEventListener('change', applyPageFilters);
        }
    });
})();
