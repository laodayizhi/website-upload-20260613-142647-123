(function () {
    var menuButton = document.querySelector(".menu-toggle");
    var mobilePanel = document.querySelector(".mobile-panel");

    if (menuButton && mobilePanel) {
        menuButton.addEventListener("click", function () {
            var open = mobilePanel.classList.toggle("is-open");
            menuButton.setAttribute("aria-expanded", open ? "true" : "false");
        });
    }

    document.querySelectorAll(".site-search-form").forEach(function (form) {
        form.addEventListener("submit", function (event) {
            var input = form.querySelector("input[name='q']");
            if (!input) {
                return;
            }
            var value = input.value.trim();
            if (!value) {
                event.preventDefault();
                input.focus();
            }
        });
    });

    var slider = document.querySelector(".hero-slider");
    if (slider) {
        var slides = Array.prototype.slice.call(slider.querySelectorAll(".hero-slide"));
        var dots = Array.prototype.slice.call(slider.querySelectorAll(".hero-dot"));
        var active = 0;
        var timer = null;

        function showSlide(index) {
            active = (index + slides.length) % slides.length;
            slides.forEach(function (slide, slideIndex) {
                slide.classList.toggle("is-active", slideIndex === active);
            });
            dots.forEach(function (dot, dotIndex) {
                dot.classList.toggle("is-active", dotIndex === active);
            });
        }

        function startTimer() {
            if (timer) {
                clearInterval(timer);
            }
            timer = setInterval(function () {
                showSlide(active + 1);
            }, 5200);
        }

        dots.forEach(function (dot, index) {
            dot.addEventListener("click", function () {
                showSlide(index);
                startTimer();
            });
        });

        startTimer();
    }

    var filterInput = document.querySelector("[data-filter-input]");
    var filterScope = document.querySelector("[data-filter-scope]");

    if (filterInput && filterScope) {
        var cards = Array.prototype.slice.call(filterScope.querySelectorAll(".movie-card"));
        var params = new URLSearchParams(window.location.search);
        var query = params.get("q") || "";

        function normalize(value) {
            return (value || "").toString().trim().toLowerCase();
        }

        function applyFilter() {
            var value = normalize(filterInput.value);
            cards.forEach(function (card) {
                var text = normalize(card.getAttribute("data-card-search") + " " + card.textContent);
                card.setAttribute("data-hidden", value && text.indexOf(value) === -1 ? "true" : "false");
            });
        }

        if (query) {
            filterInput.value = query;
        }

        filterInput.addEventListener("input", applyFilter);
        applyFilter();
    }
}());
