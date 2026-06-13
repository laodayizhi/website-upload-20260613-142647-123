(function () {
    function createMoviePlayer(videoId, source, overlaySelector) {
        var video = document.getElementById(videoId);
        var overlay = document.querySelector(overlaySelector);
        var hls = null;
        var ready = false;

        if (!video || !source) {
            return;
        }

        function attachSource() {
            if (ready) {
                return;
            }

            ready = true;

            if (video.canPlayType('application/vnd.apple.mpegurl')) {
                video.src = source;
                return;
            }

            if (window.Hls && window.Hls.isSupported()) {
                hls = new window.Hls({
                    enableWorker: true,
                    lowLatencyMode: true,
                    backBufferLength: 90
                });
                hls.loadSource(source);
                hls.attachMedia(video);
                return;
            }

            video.src = source;
        }

        function startPlayback() {
            attachSource();

            if (overlay) {
                overlay.classList.add('is-hidden');
            }

            video.controls = true;
            var playAttempt = video.play();

            if (playAttempt && typeof playAttempt.catch === 'function') {
                playAttempt.catch(function () {
                    video.controls = true;
                });
            }
        }

        if (overlay) {
            overlay.addEventListener('click', startPlayback);
        }

        video.addEventListener('click', function () {
            if (video.paused) {
                startPlayback();
            }
        });

        video.addEventListener('play', function () {
            if (overlay) {
                overlay.classList.add('is-hidden');
            }
        });

        window.addEventListener('pagehide', function () {
            if (hls && typeof hls.destroy === 'function') {
                hls.destroy();
            }
        });
    }

    window.createMoviePlayer = createMoviePlayer;
})();
