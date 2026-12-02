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
        { id: 'Xnpr7TII-vA', title: 'Ceremonia boda Karmen y Marcos' },
        { id: 'txN5UHVvgvo', title: 'Concurso boda Karmen y Marcos' },
        { id: 'AiNBg9MAQVw', title: 'Concierto AcanoA' }
    ];

    var grid = document.getElementById('videoGrid');
    if (!grid) return;

    function playVideo(card, frame, video) {
        if (frame.dataset.playing) return;
        frame.dataset.playing = '1';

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
        card.classList.add('is-playing');
    }

    function createCard(video) {
        var card = document.createElement('article');
        card.className = 'video-card';

        var frame = document.createElement('div');
        frame.className = 'video-frame';

        var facade = document.createElement('button');
        facade.type = 'button';
        facade.className = 'video-facade';
        facade.setAttribute('aria-label', 'Reproducir vídeo: ' + video.title);

        var thumb = document.createElement('img');
        thumb.className = 'video-thumb';
        thumb.src = 'https://i.ytimg.com/vi/' + encodeURIComponent(video.id) + '/maxresdefault.jpg';
        thumb.alt = '';
        thumb.width = 1280;
        thumb.height = 720;
        thumb.loading = 'lazy';
        thumb.decoding = 'async';
        // Si el vídeo no tiene miniatura grande (o todavía no tiene ninguna), se
        // prueba la de 480 px y, si tampoco existe, se deja el marco con el play.
        thumb.addEventListener('error', function () {
            if (thumb.dataset.fallback === 'hq') {
                thumb.remove();
                facade.classList.add('video-facade--nothumb');
                return;
            }
            thumb.dataset.fallback = 'hq';
            thumb.src = 'https://i.ytimg.com/vi/' + encodeURIComponent(video.id) + '/hqdefault.jpg';
        });

        var play = document.createElement('span');
        play.className = 'video-play';
        play.setAttribute('aria-hidden', 'true');
        play.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z" fill="currentColor" stroke="none"></path></svg>';

        facade.appendChild(thumb);
        facade.appendChild(play);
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
        link.href = 'https://www.youtube.com/watch?v=' + encodeURIComponent(video.id);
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