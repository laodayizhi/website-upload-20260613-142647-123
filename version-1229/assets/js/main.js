(function () {
  var navToggle = document.querySelector('[data-nav-toggle]');
  var navMenu = document.querySelector('[data-nav-menu]');

  if (navToggle && navMenu) {
    navToggle.addEventListener('click', function () {
      navMenu.classList.toggle('open');
    });
  }

  var slides = Array.prototype.slice.call(document.querySelectorAll('[data-hero-slide]'));
  var dots = Array.prototype.slice.call(document.querySelectorAll('[data-hero-dot]'));
  var current = 0;

  function showSlide(index) {
    if (!slides.length) {
      return;
    }
    current = (index + slides.length) % slides.length;
    slides.forEach(function (slide, slideIndex) {
      slide.classList.toggle('active', slideIndex === current);
    });
    dots.forEach(function (dot, dotIndex) {
      dot.classList.toggle('active', dotIndex === current);
    });
  }

  dots.forEach(function (dot, dotIndex) {
    dot.addEventListener('click', function () {
      showSlide(dotIndex);
    });
  });

  if (slides.length > 1) {
    setInterval(function () {
      showSlide(current + 1);
    }, 5200);
  }

  showSlide(0);

  var grids = Array.prototype.slice.call(document.querySelectorAll('[data-filter-grid]'));

  var homeSearch = document.querySelector('[data-home-search]');

  if (homeSearch) {
    homeSearch.addEventListener('keydown', function (event) {
      if (event.key === 'Enter') {
        var value = homeSearch.value.trim();
        if (value) {
          window.location.href = 'search.html?q=' + encodeURIComponent(value);
        } else {
          window.location.href = 'search.html';
        }
      }
    });
  }

  grids.forEach(function (grid) {
    var scope = grid.closest('[data-filter-scope]') || document;
    var searchInput = scope.querySelector('[data-search-input]');
    var regionSelect = scope.querySelector('[data-region-select]');
    var typeSelect = scope.querySelector('[data-type-select]');
    var emptyState = scope.querySelector('[data-empty-state]');
    var cards = Array.prototype.slice.call(grid.querySelectorAll('.movie-card'));

    function normalize(value) {
      return (value || '').toString().trim().toLowerCase();
    }

    if (searchInput) {
      var initialKeyword = new URLSearchParams(window.location.search).get('q');
      if (initialKeyword) {
        searchInput.value = initialKeyword;
      }
    }

    function update() {
      var keyword = normalize(searchInput ? searchInput.value : '');
      var region = normalize(regionSelect ? regionSelect.value : '');
      var type = normalize(typeSelect ? typeSelect.value : '');
      var visible = 0;

      cards.forEach(function (card) {
        var text = normalize([
          card.getAttribute('data-title'),
          card.getAttribute('data-region'),
          card.getAttribute('data-type'),
          card.getAttribute('data-genre'),
          card.getAttribute('data-year')
        ].join(' '));
        var cardRegion = normalize(card.getAttribute('data-region'));
        var cardType = normalize(card.getAttribute('data-type'));
        var matched = true;

        if (keyword && text.indexOf(keyword) === -1) {
          matched = false;
        }
        if (region && cardRegion.indexOf(region) === -1) {
          matched = false;
        }
        if (type && cardType.indexOf(type) === -1) {
          matched = false;
        }

        card.style.display = matched ? '' : 'none';
        if (matched) {
          visible += 1;
        }
      });

      if (emptyState) {
        emptyState.classList.toggle('visible', visible === 0);
      }
    }

    [searchInput, regionSelect, typeSelect].forEach(function (element) {
      if (element) {
        element.addEventListener('input', update);
        element.addEventListener('change', update);
      }
    });

    update();
  });
})();
