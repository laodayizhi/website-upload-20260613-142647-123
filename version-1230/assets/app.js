(function() {
  function onReady(callback) {
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", callback);
    } else {
      callback();
    }
  }

  function setupMobileMenu() {
    var button = document.querySelector("[data-mobile-menu-button]");
    var menu = document.querySelector("[data-mobile-menu]");
    if (!button || !menu) {
      return;
    }
    button.addEventListener("click", function() {
      menu.classList.toggle("open");
    });
  }

  function setupHero() {
    var hero = document.querySelector("[data-hero]");
    if (!hero) {
      return;
    }
    var slides = Array.prototype.slice.call(hero.querySelectorAll("[data-hero-slide]"));
    var dots = Array.prototype.slice.call(hero.querySelectorAll("[data-hero-dot]"));
    var prev = hero.querySelector("[data-hero-prev]");
    var next = hero.querySelector("[data-hero-next]");
    var index = 0;
    var timer = null;

    function show(target) {
      index = (target + slides.length) % slides.length;
      slides.forEach(function(slide, slideIndex) {
        slide.classList.toggle("active", slideIndex === index);
      });
      dots.forEach(function(dot, dotIndex) {
        dot.classList.toggle("active", dotIndex === index);
      });
    }

    function restart() {
      if (timer) {
        clearInterval(timer);
      }
      timer = setInterval(function() {
        show(index + 1);
      }, 5200);
    }

    dots.forEach(function(dot, dotIndex) {
      dot.addEventListener("click", function() {
        show(dotIndex);
        restart();
      });
    });

    if (prev) {
      prev.addEventListener("click", function() {
        show(index - 1);
        restart();
      });
    }

    if (next) {
      next.addEventListener("click", function() {
        show(index + 1);
        restart();
      });
    }

    show(0);
    restart();
  }

  function setupFilters() {
    var scopes = Array.prototype.slice.call(document.querySelectorAll("[data-filter-scope]"));
    scopes.forEach(function(scope) {
      var input = scope.querySelector("[data-filter-input]");
      var selects = Array.prototype.slice.call(scope.querySelectorAll("[data-filter-select]"));
      var cards = Array.prototype.slice.call(scope.querySelectorAll(".movie-card, .ranking-row"));
      var empty = scope.querySelector("[data-empty-state]");

      function valueOf(selectName) {
        var match = selects.find(function(select) {
          return select.getAttribute("data-filter-select") === selectName;
        });
        return match ? match.value : "";
      }

      function cardText(card) {
        return (card.getAttribute("data-search") || card.textContent || "").toLowerCase();
      }

      function apply() {
        var keyword = input ? input.value.trim().toLowerCase() : "";
        var region = valueOf("region");
        var year = valueOf("year");
        var type = valueOf("type");
        var visibleCount = 0;

        cards.forEach(function(card) {
          var matchesKeyword = !keyword || cardText(card).indexOf(keyword) !== -1;
          var matchesRegion = !region || card.getAttribute("data-region") === region;
          var matchesYear = !year || card.getAttribute("data-year") === year;
          var matchesType = !type || card.getAttribute("data-type") === type;
          var visible = matchesKeyword && matchesRegion && matchesYear && matchesType;
          card.style.display = visible ? "" : "none";
          if (visible) {
            visibleCount += 1;
          }
        });

        if (empty) {
          empty.classList.toggle("show", visibleCount === 0);
        }
      }

      if (input) {
        input.addEventListener("input", apply);
      }
      selects.forEach(function(select) {
        select.addEventListener("change", apply);
      });
      apply();
    });
  }

  window.initMoviePlayer = function(sourceUrl) {
    var video = document.getElementById("movie-video");
    var overlay = document.getElementById("player-overlay");
    if (!video || !sourceUrl) {
      return;
    }

    if (video.canPlayType("application/vnd.apple.mpegurl")) {
      video.src = sourceUrl;
    } else if (window.Hls && window.Hls.isSupported()) {
      var hls = new window.Hls({
        enableWorker: true,
        lowLatencyMode: true
      });
      hls.loadSource(sourceUrl);
      hls.attachMedia(video);
    } else {
      video.src = sourceUrl;
    }

    function hideOverlay() {
      if (overlay) {
        overlay.classList.add("is-hidden");
      }
    }

    function showOverlay() {
      if (overlay && video.paused && video.currentTime === 0) {
        overlay.classList.remove("is-hidden");
      }
    }

    function playVideo() {
      hideOverlay();
      var promise = video.play();
      if (promise && typeof promise.catch === "function") {
        promise.catch(function() {
          if (overlay) {
            overlay.classList.remove("is-hidden");
          }
        });
      }
    }

    if (overlay) {
      overlay.addEventListener("click", playVideo);
    }

    video.addEventListener("click", function() {
      if (video.paused) {
        playVideo();
      }
    });

    video.addEventListener("play", hideOverlay);
    video.addEventListener("ended", showOverlay);
  };

  onReady(function() {
    setupMobileMenu();
    setupHero();
    setupFilters();
  });
})();
