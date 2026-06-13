(function () {
    var form = document.querySelector('[data-search-form]');
    var input = document.querySelector('[data-global-search-input]');
    var results = document.querySelector('[data-search-results]');
    var status = document.querySelector('[data-search-status]');
    var movies = window.MOVIE_SEARCH_DATA || [];

    function escapeHtml(value) {
        return String(value || '')
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#039;');
    }

    function card(movie) {
        var tags = (movie.tags || []).slice(0, 3).map(function (tag) {
            return '<span>' + escapeHtml(tag) + '</span>';
        }).join('');

        return '' +
            '<article class="movie-card movie-card-compact">' +
                '<a href="' + escapeHtml(movie.url) + '" class="movie-card-link">' +
                    '<div class="movie-poster">' +
                        '<img src="' + escapeHtml(movie.cover) + '" alt="' + escapeHtml(movie.title) + '" loading="lazy">' +
                        '<span class="poster-badge">' + escapeHtml(movie.region) + '</span>' +
                    '</div>' +
                    '<div class="movie-card-body">' +
                        '<h3>' + escapeHtml(movie.title) + '</h3>' +
                        '<p class="movie-meta">' + escapeHtml(movie.year) + ' · ' + escapeHtml(movie.type) + ' · ' + escapeHtml(movie.genre) + '</p>' +
                        '<p class="movie-one-line">' + escapeHtml(movie.oneLine) + '</p>' +
                        '<div class="tag-list">' + tags + '</div>' +
                    '</div>' +
                '</a>' +
            '</article>';
    }

    function render(list, keyword) {
        if (!results || !status) {
            return;
        }

        if (!list.length) {
            status.textContent = '没有找到匹配内容';
            results.innerHTML = '';
            return;
        }

        status.textContent = keyword ? '搜索结果' : '热门内容';
        results.innerHTML = list.slice(0, 120).map(card).join('');
    }

    function runSearch() {
        var keyword = input ? input.value.trim().toLowerCase() : '';

        if (!keyword) {
            render(movies.slice(0, 24), '');
            return;
        }

        var matched = movies.filter(function (movie) {
            var text = [
                movie.title,
                movie.region,
                movie.type,
                movie.year,
                movie.genre,
                movie.category,
                (movie.tags || []).join(' '),
                movie.oneLine
            ].join(' ').toLowerCase();
            return text.indexOf(keyword) !== -1;
        });

        render(matched, keyword);
    }

    if (form) {
        form.addEventListener('submit', function (event) {
            event.preventDefault();
            runSearch();
        });
    }

    if (input) {
        input.addEventListener('input', runSearch);
        var params = new URLSearchParams(window.location.search);
        var query = params.get('q');

        if (query) {
            input.value = query;
            runSearch();
        }
    }
})();
