/**
 * Vídeos de la boda en YouTube.
 *
 * La miniatura es una imagen ligera y el reproductor de YouTube solo se carga
 * al pulsar sobre el vídeo: así la página sigue siendo rápida y no se envían
 * cookies de YouTube hasta que alguien quiere verlo.
 *
 * Para añadir otro vídeo basta con copiar una línea del array y cambiar el id
 * (la parte que va después de `v=` en la URL de YouTube) y el título.
 */
(function () {
    'use strict';

    var VIDEOS = [
        { id: 'hF9qQVC2RLo', title: 'Trailer boda Karmen y Marcos' },
        { id: 'C-P4DwEVHZM', title: 'Preparativos boda Karmen y Marcos' },
        { id: 'Xnpr7TII-vA', title: 'Ceremonia boda Karmen y Marcos' },
        // Este también está limitado por derechos de autor: se abre en YouTube.
        { id: 'kN8fvHFXORw', title: 'Micro abierto boda Karmen y Marcos', external: true },
        { id: 'a7eblcFvjLo', title: 'Baile folk boda Karmen y Marcos' },
        { id: 'txN5UHVvgvo', title: 'Concurso boda Karmen y Marcos' },
        // Nueva cena
        { id: 'MfkcyOxlZls', title: 'Cena boda Karmen y Marcos' }, // `external: true` si YouTube bloquea la inserción
        // `external: true` abre el vídeo en YouTube: este tiene la inserción
        // bloqueada por derechos de autor y no se puede reproducir incrustado.
        { id: 'AiNBg9MAQVw', title: 'Concierto AcanoA', external: true }
    ];

    var grid = document.getElementById('videoGrid');
    if (!grid) return;

    var apiPromise = null;

    // La API del reproductor se carga solo al pulsar un vídeo y permite saber
    // si el vídeo se puede incrustar. Si está bloqueado (error 150), se muestra
    // la miniatura con un enlace a YouTube en lugar del cartel de error.
    function loadYouTubeApi() {
        if (window.YT && window.YT.Player) return Promise.resolve();
        if (apiPromise) return apiPromise;

        apiPromise = new Promise(function (resolve) {
            var previous = window.onYouTubeIframeAPIReady;
            window.onYouTubeIframeAPIReady = function () {
                if (typeof previous === 'function') previous();
                resolve();
            };

            var script = document.createElement('script');
            script.src = 'https://www.youtube.com/iframe_api';
            script.async = true;
            document.head.appendChild(script);

            // Si la API no carga (bloqueadores), se usa el iframe clásico.
            setTimeout(resolve, 3500);
        });
        return apiPromise;
    }

    function watchUrl(video) {
        return 'https://www.youtube.com/watch?v=' + encodeURIComponent(video.id);
    }

    function thumbUrl(video, size) {
        return 'https://i.ytimg.com/vi/' + encodeURIComponent(video.id) + '/' + size + '.jpg';
    }

    function createThumb(video) {
        var thumb = document.createElement('img');
        thumb.className = 'video-thumb';
        thumb.src = thumbUrl(video, 'maxresdefault');
        thumb.alt = '';
        thumb.width = 1280;
        thumb.height = 720;
        thumb.loading = 'lazy';
        thumb.decoding = 'async';
        // Si el vídeo no tiene miniatura grande (o todavía no tiene ninguna), se
        // prueba la de 480 px y, si tampoco existe, se deja el marco con el play.
        thumb.addEventListener('error', function () {
            if (thumb.dataset.fallback === 'hq') {
                var facade = thumb.parentNode;
                thumb.remove();
                if (facade) facade.classList.add('video-facade--nothumb');
                return;
            }
            thumb.dataset.fallback = 'hq';
            thumb.src = thumbUrl(video, 'hqdefault');
        });
        return thumb;
    }

    function createPlayIcon() {
        var play = document.createElement('span');
        play.className = 'video-play';
        play.setAttribute('aria-hidden', 'true');
        play.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z" fill="currentColor" stroke="none"></path></svg>';
        return play;
    }

    // Tarjeta para vídeos que no permiten inserción: misma imagen y play, pero
    // abre YouTube en una pestaña nueva.
    function createExternalLink(video) {
        var link = document.createElement('a');
        link.className = 'video-facade';
        link.href = watchUrl(video);
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
        link.setAttribute('aria-label', 'Ver en YouTube: ' + video.title);
        link.appendChild(createThumb(video));
        link.appendChild(createPlayIcon());
        return link;
    }

    // Si YouTube no permite insertar el vídeo, la tarjeta vuelve a su estado
    // inicial (miniatura y play) y el play abre YouTube en una pestaña nueva.
    function blockedVideo(card, frame, video) {
        if (card.dataset.blocked) return;
        card.dataset.blocked = '1';
        card.classList.remove('is-playing');

        var link = createExternalLink(video);
        frame.innerHTML = '';
        frame.appendChild(link);
        delete frame.dataset.playing;
    }

    function playClassic(frame, video) {
        var iframe = document.createElement('iframe');
        iframe.src = 'https://www.youtube-nocookie.com/embed/' + encodeURIComponent(video.id) +
            '?autoplay=1&rel=0&modestbranding=1';
        iframe.title = video.title;
        iframe.loading = 'lazy';
        iframe.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share';
        iframe.allowFullscreen = true;
        iframe.setAttribute('referrerpolicy', 'strict-origin-when-cross-origin');

        frame.innerHTML = '';
        frame.appendChild(iframe);
    }

    function playVideo(card, frame, video) {
        if (card.dataset.blocked || frame.dataset.playing) return;
        frame.dataset.playing = '1';
        card.classList.add('is-playing');

        var mount = document.createElement('div');
        mount.className = 'video-mount';
        frame.innerHTML = '';
        frame.appendChild(mount);

        loadYouTubeApi().then(function () {
            if (!(window.YT && window.YT.Player)) {
                playClassic(frame, video);
                return;
            }

            new window.YT.Player(mount, {
                videoId: video.id,
                host: 'https://www.youtube-nocookie.com',
                width: '100%',
                height: '100%',
                playerVars: { autoplay: 1, rel: 0, playsinline: 1 },
                events: {
                    onError: function () {
                        blockedVideo(card, frame, video);
                    }
                }
            });
        });
    }

    function createCard(video) {
        var card = document.createElement('article');
        card.className = 'video-card';

        var frame = document.createElement('div');
        frame.className = 'video-frame';

        // Vídeos marcados como externos abren YouTube directamente al pulsarlos.
        if (video.external) {
            frame.appendChild(createExternalLink(video));

            var externalInfo = document.createElement('div');
            externalInfo.className = 'video-info';

            var externalTitle = document.createElement('h3');
            externalTitle.className = 'video-title';
            externalTitle.textContent = video.title;

            var externalLink = document.createElement('a');
            externalLink.className = 'video-link';
            externalLink.href = watchUrl(video);
            externalLink.target = '_blank';
            externalLink.rel = 'noopener noreferrer';
            externalLink.textContent = 'Ver en YouTube';

            externalInfo.appendChild(externalTitle);
            externalInfo.appendChild(externalLink);

            card.appendChild(frame);
            card.appendChild(externalInfo);
            return card;
        }

        var facade = document.createElement('button');
        facade.type = 'button';
        facade.className = 'video-facade';
        facade.setAttribute('aria-label', 'Reproducir vídeo: ' + video.title);

        facade.appendChild(createThumb(video));
        facade.appendChild(createPlayIcon());
        facade.addEventListener('click', function () {
            playVideo(card, frame, video);
        });

        frame.appendChild(facade);

        var info = document.createElement('div');
        info.className = 'video-info';

        var title = document.createElement('h3');
        title.className = 'video-title';
        title.textContent = video.title;

        var link = document.createElement('a');
        link.className = 'video-link';
        link.href = watchUrl(video);
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
        link.textContent = 'Ver en YouTube';

        info.appendChild(title);
        info.appendChild(link);

        card.appendChild(frame);
        card.appendChild(info);
        return card;
    }

    VIDEOS.forEach(function (video) {
        grid.appendChild(createCard(video));
    });
})();