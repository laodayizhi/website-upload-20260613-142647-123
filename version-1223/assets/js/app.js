(function () {
    const body = document.body;
    const menuToggle = document.querySelector(".menu-toggle");
    const mobilePanel = document.querySelector(".mobile-panel");

    if (menuToggle && mobilePanel) {
        menuToggle.addEventListener("click", function () {
            const open = mobilePanel.classList.toggle("is-open");
            menuToggle.setAttribute("aria-expanded", String(open));
        });
    }

    const slides = Array.from(document.querySelectorAll("[data-hero-slide]"));
    const dots = Array.from(document.querySelectorAll("[data-hero-dot]"));
    const prev = document.querySelector("[data-hero-prev]");
    const next = document.querySelector("[data-hero-next]");
    let currentSlide = 0;
    let heroTimer = null;

    function showSlide(index) {
        if (!slides.length) {
            return;
        }
        currentSlide = (index + slides.length) % slides.length;
        slides.forEach(function (slide, position) {
            slide.classList.toggle("active", position === currentSlide);
        });
        dots.forEach(function (dot, position) {
            dot.classList.toggle("active", position === currentSlide);
        });
    }

    function scheduleHero() {
        if (!slides.length) {
            return;
        }
        window.clearInterval(heroTimer);
        heroTimer = window.setInterval(function () {
            showSlide(currentSlide + 1);
        }, 5200);
    }

    if (slides.length) {
        showSlide(0);
        scheduleHero();
        dots.forEach(function (dot) {
            dot.addEventListener("click", function () {
                showSlide(Number(dot.getAttribute("data-hero-dot")) || 0);
                scheduleHero();
            });
        });
        if (prev) {
            prev.addEventListener("click", function () {
                showSlide(currentSlide - 1);
                scheduleHero();
            });
        }
        if (next) {
            next.addEventListener("click", function () {
                showSlide(currentSlide + 1);
                scheduleHero();
            });
        }
    }

    function normalize(value) {
        return String(value || "").trim().toLowerCase();
    }

    function resultTemplate(item) {
        return "<a href="" + item.link + "">" + item.title + "<span>" + item.year + " · " + item.genre + "</span></a>";
    }

    function bindGlobalSearch(input) {
        const box = input.parentElement.querySelector(".search-results");
        if (!box) {
            return;
        }
        input.addEventListener("input", function () {
            const keyword = normalize(input.value);
            if (!keyword) {
                box.classList.remove("is-open");
                box.innerHTML = "";
                return;
            }
            const list = (typeof MOVIE_SEARCH_INDEX !== "undefined" ? MOVIE_SEARCH_INDEX : [])
                .filter(function (item) {
                    const text = normalize(item.title + " " + item.genre + " " + item.year + " " + item.type);
                    return text.indexOf(keyword) > -1;
                })
                .slice(0, 9);
            box.innerHTML = list.map(resultTemplate).join("");
            box.classList.toggle("is-open", list.length > 0);
        });
        input.addEventListener("keydown", function (event) {
            if (event.key === "Enter") {
                event.preventDefault();
                const first = box.querySelector("a");
                if (first) {
                    window.location.href = first.getAttribute("href");
                }
            }
        });
        document.addEventListener("click", function (event) {
            if (!input.parentElement.contains(event.target)) {
                box.classList.remove("is-open");
            }
        });
    }

    Array.from(document.querySelectorAll(".js-global-search")).forEach(bindGlobalSearch);

    Array.from(document.querySelectorAll("form[role='search'], form[role="search"]")).forEach(function (form) {
        form.addEventListener("submit", function (event) {
            event.preventDefault();
            const first = form.querySelector(".search-results a");
            if (first) {
                window.location.href = first.getAttribute("href");
            }
        });
    });

    function filterCards() {
        const scope = document.querySelector(".js-filter-scope");
        const input = document.querySelector(".js-filter-input");
        if (!scope) {
            return;
        }
        const keyword = normalize(input ? input.value : "");
        const activePill = document.querySelector(".filter-pill.active");
        const filterValue = activePill ? activePill.getAttribute("data-filter-value") : "all";
        const filterField = activePill ? activePill.getAttribute("data-filter-field") : "";
        Array.from(scope.querySelectorAll(".movie-card")).forEach(function (card) {
            const text = normalize(card.getAttribute("data-title") + " " + card.getAttribute("data-genre") + " " + card.getAttribute("data-year") + " " + card.getAttribute("data-type"));
            const fieldValue = normalize(card.getAttribute("data-" + filterField));
            const keywordMatch = !keyword || text.indexOf(keyword) > -1;
            const pillMatch = !filterValue || filterValue === "all" || fieldValue.indexOf(normalize(filterValue)) > -1;
            card.classList.toggle("is-hidden", !(keywordMatch && pillMatch));
        });
    }

    Array.from(document.querySelectorAll(".js-filter-input")).forEach(function (input) {
        input.addEventListener("input", filterCards);
    });

    Array.from(document.querySelectorAll(".filter-pill")).forEach(function (pill) {
        pill.addEventListener("click", function () {
            Array.from(document.querySelectorAll(".filter-pill")).forEach(function (item) {
                item.classList.remove("active");
            });
            pill.classList.add("active");
            filterCards();
        });
    });

    let hlsLoader = null;

    function loadHls() {
        if (window.Hls) {
            return Promise.resolve();
        }
        if (hlsLoader) {
            return hlsLoader;
        }
        hlsLoader = new Promise(function (resolve, reject) {
            const script = document.createElement("script");
            script.src = "https://cdn.jsdelivr.net/npm/hls.js@1.5.20/dist/hls.min.js";
            script.onload = resolve;
            script.onerror = reject;
            document.head.appendChild(script);
        });
        return hlsLoader;
    }

    function mountPlayer() {
        const shell = document.querySelector("[data-player]");
        if (!shell) {
            return;
        }
        const video = shell.querySelector("video");
        const overlay = shell.querySelector("[data-play-button]");
        const stream = shell.getAttribute("data-stream");
        let ready = false;
        let hls = null;

        function attachStream() {
            if (ready || !video || !stream) {
                return Promise.resolve();
            }
            ready = true;
            if (video.canPlayType("application/vnd.apple.mpegurl")) {
                video.src = stream;
                return Promise.resolve();
            }
            return loadHls().then(function () {
                if (window.Hls && window.Hls.isSupported()) {
                    hls = new window.Hls({ enableWorker: true });
                    hls.loadSource(stream);
                    hls.attachMedia(video);
                } else {
                    video.src = stream;
                }
            });
        }

        function startPlayback() {
            shell.classList.add("is-playing");
            attachStream().then(function () {
                const playPromise = video.play();
                if (playPromise && typeof playPromise.catch === "function") {
                    playPromise.catch(function () {});
                }
            });
        }

        if (overlay) {
            overlay.addEventListener("click", startPlayback);
        }
        if (video) {
            video.addEventListener("click", function () {
                if (video.paused) {
                    startPlayback();
                }
            });
            video.addEventListener("play", function () {
                shell.classList.add("is-playing");
            });
            video.addEventListener("ended", function () {
                if (hls) {
                    hls.stopLoad();
                }
            });
        }
    }

    mountPlayer();
})();
