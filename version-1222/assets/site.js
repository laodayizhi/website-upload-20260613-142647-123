
(function () {
  function ready(callback) {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', callback);
    } else {
      callback();
    }
  }

  function setupMobileMenu() {
    var button = document.querySelector('[data-menu-button]');
    var panel = document.querySelector('[data-mobile-panel]');
    if (!button || !panel) {
      return;
    }
    button.addEventListener('click', function () {
      panel.classList.toggle('open');
    });
  }

  function setupHero() {
    var slider = document.querySelector('[data-hero-slider]');
    if (!slider) {
      return;
    }
    var slides = Array.prototype.slice.call(slider.querySelectorAll('[data-hero-slide]'));
    var dots = Array.prototype.slice.call(slider.querySelectorAll('[data-hero-dot]'));
    var prev = slider.querySelector('[data-hero-prev]');
    var next = slider.querySelector('[data-hero-next]');
    var index = 0;
    var timer = null;

    function show(target) {
      if (!slides.length) {
        return;
      }
      index = (target + slides.length) % slides.length;
      slides.forEach(function (slide, i) {
        slide.classList.toggle('active', i === index);
      });
      dots.forEach(function (dot, i) {
        dot.classList.toggle('active', i === index);
      });
    }

    function start() {
      stop();
      timer = window.setInterval(function () {
        show(index + 1);
      }, 5200);
    }

    function stop() {
      if (timer) {
        window.clearInterval(timer);
      }
    }

    dots.forEach(function (dot) {
      dot.addEventListener('click', function () {
        show(parseInt(dot.getAttribute('data-hero-dot'), 10) || 0);
        start();
      });
    });

    if (prev) {
      prev.addEventListener('click', function () {
        show(index - 1);
        start();
      });
    }

    if (next) {
      next.addEventListener('click', function () {
        show(index + 1);
        start();
      });
    }

    slider.addEventListener('mouseenter', stop);
    slider.addEventListener('mouseleave', start);
    show(0);
    start();
  }

  function setupHeaderSearch() {
    var forms = Array.prototype.slice.call(document.querySelectorAll('[data-site-search-form]'));
    forms.forEach(function (form) {
      form.addEventListener('submit', function (event) {
        var input = form.querySelector('input[name="q"]');
        var value = input ? input.value.trim() : '';
        if (!value) {
          event.preventDefault();
          window.location.href = './search.html';
        }
      });
    });
  }

  function setupFilters() {
    var panel = document.querySelector('[data-filter-panel]');
    var container = document.querySelector('[data-card-container]');
    if (!panel || !container) {
      return;
    }
    var cards = Array.prototype.slice.call(container.querySelectorAll('[data-movie-card]'));
    var input = panel.querySelector('[data-filter-input]');
    var year = panel.querySelector('[data-filter-year]');
    var type = panel.querySelector('[data-filter-type]');
    var category = panel.querySelector('[data-filter-category]');
    var sort = panel.querySelector('[data-sort-select]');
    var empty = document.querySelector('[data-empty-message]');
    var params = new URLSearchParams(window.location.search);
    var initial = params.get('q') || '';

    if (input && initial) {
      input.value = initial;
    }

    function applySort() {
      if (!sort || sort.value === 'default') {
        return;
      }
      var sorted = cards.slice();
      if (sort.value === 'year-desc') {
        sorted.sort(function (a, b) {
          return (parseInt(b.getAttribute('data-year'), 10) || 0) - (parseInt(a.getAttribute('data-year'), 10) || 0);
        });
      }
      if (sort.value === 'title-asc') {
        sorted.sort(function (a, b) {
          return a.getAttribute('data-search').localeCompare(b.getAttribute('data-search'), 'zh-CN');
        });
      }
      sorted.forEach(function (card) {
        container.appendChild(card);
      });
    }

    function applyFilter() {
      var q = input ? input.value.trim().toLowerCase() : '';
      var y = year ? year.value : '';
      var t = type ? type.value : '';
      var c = category ? category.value : '';
      var visible = 0;

      cards.forEach(function (card) {
        var text = card.getAttribute('data-search') || '';
        var match = true;
        if (q && text.indexOf(q) === -1) {
          match = false;
        }
        if (y && card.getAttribute('data-year') !== y) {
          match = false;
        }
        if (t && card.getAttribute('data-type') !== t) {
          match = false;
        }
        if (c && card.getAttribute('data-category') !== c) {
          match = false;
        }
        card.hidden = !match;
        if (match) {
          visible += 1;
        }
      });

      if (empty) {
        empty.hidden = visible !== 0;
      }
    }

    [input, year, type, category].forEach(function (element) {
      if (element) {
        element.addEventListener('input', applyFilter);
        element.addEventListener('change', applyFilter);
      }
    });

    if (sort) {
      sort.addEventListener('change', function () {
        applySort();
        applyFilter();
      });
    }

    applySort();
    applyFilter();
  }

  function initPlayer(streamUrl) {
    var box = document.querySelector('[data-player-box]');
    var video = document.querySelector('[data-main-video]');
    var overlay = document.querySelector('[data-play-overlay]');
    if (!box || !video || !overlay || !streamUrl) {
      return;
    }
    var loaded = false;
    var hlsInstance = null;

    function playNow() {
      var attempt = video.play();
      if (attempt && typeof attempt.catch === 'function') {
        attempt.catch(function () {});
      }
    }

    function load() {
      box.classList.add('is-playing');
      overlay.hidden = true;
      if (loaded) {
        playNow();
        return;
      }
      loaded = true;
      if (video.canPlayType('application/vnd.apple.mpegurl')) {
        video.src = streamUrl;
        video.addEventListener('loadedmetadata', playNow, { once: true });
      } else if (window.Hls && window.Hls.isSupported()) {
        hlsInstance = new window.Hls({ enableWorker: true });
        hlsInstance.loadSource(streamUrl);
        hlsInstance.attachMedia(video);
        hlsInstance.on(window.Hls.Events.MANIFEST_PARSED, playNow);
      } else {
        video.src = streamUrl;
        playNow();
      }
    }

    overlay.addEventListener('click', load);
    video.addEventListener('click', function () {
      if (!loaded) {
        load();
      }
    });
    window.addEventListener('beforeunload', function () {
      if (hlsInstance) {
        hlsInstance.destroy();
      }
    });
  }

  ready(function () {
    setupMobileMenu();
    setupHero();
    setupHeaderSearch();
    setupFilters();
  });

  window.MovieSite = {
    initPlayer: initPlayer
  };
})();
