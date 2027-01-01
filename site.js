(function () {
  const pageId = document.body.dataset.page;
  const original = (window.CONTENT && window.CONTENT[pageId]) || {};
  const data = original;

  const setText = (key, value) => {
    document.querySelectorAll(`[data-bind="${key}"]`).forEach((el) => {
      el.textContent = value || '';
    });
  };

  ['label', 'recipient', 'title', 'subtitle', 'greeting', 'message', 'closing', 'photoLabel', 'sampleNote']
    .forEach((key) => setText(key, data[key]));

  const page = document.querySelector('.page-shell');
  const letter = document.querySelector('.letter');
  if (letter && !letter.querySelector('.sample-note')) {
    const note = document.createElement('p');
    note.className = 'sample-note';
    note.dataset.bind = 'sampleNote';
    note.textContent = data.sampleNote || '';
    letter.querySelector('h2')?.before(note);
  }
  if (letter && !letter.querySelector('.replay-button')) {
    const replay = document.createElement('button');
    replay.className = 'replay-button';
    replay.type = 'button';
    replay.textContent = 'Ver la apertura otra vez';
    letter.append(replay);
  }
  if (letter && !letter.querySelector('.memory-toggle')) {
    const memoryToggle = document.createElement('button');
    memoryToggle.className = 'memory-toggle';
    memoryToggle.type = 'button';
    memoryToggle.setAttribute('aria-expanded', 'false');
    memoryToggle.textContent = '¿Quieres ver nuestros recuerdos en fotos?\nDale en este cuadrito :D';

    const gallery = document.createElement('div');
    gallery.className = 'memory-gallery';
    const memoryItems = Array.isArray(data.photos) && data.photos.length
      ? data.photos.map((src, index) => ({ src, label: `Recuerdo ${String(index + 1).padStart(2, '0')}` }))
      : [
        { label: 'Recuerdo de muestra 01', variant: 'memory-one' },
        { label: 'Recuerdo de muestra 02', variant: 'memory-two' },
        { label: 'Recuerdo de muestra 03', variant: 'memory-three' }
      ];
    memoryItems.forEach((item, index) => {
      const card = document.createElement('div');
      card.className = `memory-card ${item.variant || ['memory-one', 'memory-two', 'memory-three'][index % 3]}`;
      if (item.src) {
        card.classList.add('has-photo');
        const image = document.createElement('img');
        image.src = item.src;
        image.alt = item.label;
        image.loading = 'lazy';
        card.append(image);
      }
      const label = document.createElement('span');
      label.textContent = item.label;
      card.append(label);
      gallery.append(card);
    });
    letter.append(memoryToggle, gallery);
    memoryToggle.addEventListener('click', () => {
      const isVisible = gallery.classList.toggle('is-visible');
      memoryToggle.setAttribute('aria-expanded', String(isVisible));
      memoryToggle.classList.toggle('is-active', isVisible);
    });
  }
  page?.querySelector('#particle-canvas')?.remove();
  if (page && !page.querySelector('.particle-layer')) {
    const layer = document.createElement('div');
    layer.className = 'particle-layer';
    layer.setAttribute('aria-hidden', 'true');
    const emojis = data.type === 'romantic'
      ? ['❤️', '😻', '😘', '👾']
      : ['👾', '🤍', '💌', '🌹'];
    for (let index = 0; index < 44; index += 1) {
      const depth = .12 + Math.random() * .88;
      const particle = document.createElement('span');
      particle.className = 'falling-particle';
      particle.textContent = emojis[index % emojis.length];
      particle.style.setProperty('--x', `${Math.random() * 100}%`);
      particle.style.setProperty('--drift', `${(Math.random() - .5) * 18}vw`);
      particle.style.setProperty('--size', `${13 + depth * 22}px`);
      particle.style.setProperty('--opacity', `${.14 + depth * .82}`);
      particle.style.setProperty('--blur', `${(1 - depth) * 2.8}px`);
      particle.style.setProperty('--duration', `${12 + (1 - depth) * 15}s`);
      particle.style.setProperty('--delay', `${-Math.random() * 24}s`);
      particle.style.setProperty('--rotation', `${(Math.random() - .5) * 40}deg`);
      layer.append(particle);
    }
    page.prepend(layer);
  }

  if (page && data.audioFile && !page.querySelector('.music-player')) {
    const musicPlayer = document.createElement('section');
    musicPlayer.className = 'music-player';
    musicPlayer.setAttribute('aria-label', 'Reproductor de música');
    musicPlayer.innerHTML = `
      <div class="music-progress-row"><input class="music-progress" type="range" min="0" max="1000" value="0" aria-label="Progreso de la canción"></div>
      <button class="music-play" type="button" aria-label="Reproducir música">▶</button>
      <div class="music-info"><div class="music-title"></div><div class="music-artist"></div><div class="music-time"><span class="music-current">0:00</span><span class="music-remaining">-0:00</span></div></div>
      <audio preload="metadata"></audio>
    `;
    const audio = musicPlayer.querySelector('audio');
    const playButton = musicPlayer.querySelector('.music-play');
    const progress = musicPlayer.querySelector('.music-progress');
    const title = musicPlayer.querySelector('.music-title');
    const artist = musicPlayer.querySelector('.music-artist');
    const currentTime = musicPlayer.querySelector('.music-current');
    const remainingTime = musicPlayer.querySelector('.music-remaining');
    const formatTime = (seconds) => {
      if (!Number.isFinite(seconds) || seconds < 0) return '0:00';
      const minutes = Math.floor(seconds / 60);
      const rest = Math.floor(seconds % 60).toString().padStart(2, '0');
      return `${minutes}:${rest}`;
    };
    title.textContent = data.audioName || 'Música';
    artist.textContent = data.audioArtist || '';
    audio.src = data.audioFile;
    const updateMusic = () => {
      const duration = Number.isFinite(audio.duration) ? audio.duration : 0;
      const current = Number.isFinite(audio.currentTime) ? audio.currentTime : 0;
      currentTime.textContent = formatTime(current);
      remainingTime.textContent = `-${formatTime(Math.max(duration - current, 0))}`;
      progress.value = duration ? String(Math.round((current / duration) * 1000)) : '0';
    };
    const updateButton = () => {
      const playing = !audio.paused;
      playButton.textContent = playing ? 'Ⅱ' : '▶';
      playButton.setAttribute('aria-label', playing ? 'Pausar música' : 'Reproducir música');
      musicPlayer.classList.toggle('is-playing', playing);
    };
    playButton.addEventListener('click', async () => {
      if (audio.paused) {
        try { await audio.play(); } catch (_) { musicPlayer.classList.add('has-error'); }
      } else {
        audio.pause();
      }
      updateButton();
    });
    progress.addEventListener('input', () => {
      if (Number.isFinite(audio.duration)) audio.currentTime = (Number(progress.value) / 1000) * audio.duration;
      updateMusic();
    });
    audio.addEventListener('loadedmetadata', updateMusic);
    audio.addEventListener('timeupdate', updateMusic);
    audio.addEventListener('play', updateButton);
    audio.addEventListener('pause', updateButton);
    audio.addEventListener('ended', () => { updateMusic(); updateButton(); });
    audio.addEventListener('error', () => musicPlayer.classList.add('has-error'));
    page.append(musicPlayer);
    updateMusic();
    updateButton();

    document.body.classList.remove('choice-made');
    const choiceGate = document.createElement('div');
    choiceGate.className = 'music-choice-gate';
    choiceGate.setAttribute('role', 'dialog');
    choiceGate.setAttribute('aria-modal', 'true');
    choiceGate.setAttribute('aria-labelledby', 'music-choice-title');
    choiceGate.innerHTML = `
      <div class="music-choice-card">
        <div class="music-choice-icon">♪</div>
        <p class="music-choice-kicker">Antes de abrir tu sorpresa</p>
        <h2 id="music-choice-title">Esta página tiene una canción para ti</h2>
        <p class="music-choice-song"></p>
        <p class="music-choice-copy">La música forma parte del detalle. Elige cómo quieres vivir este momento.</p>
        <div class="music-choice-actions">
          <button class="music-choice-start" type="button">Iniciar música</button>
          <button class="music-choice-silent" type="button">Ver sin música :C</button>
        </div>
      </div>
    `;
    choiceGate.querySelector('.music-choice-song').textContent = `${data.audioName || 'Canción especial'} · ${data.audioArtist || ''}`;
    document.body.append(choiceGate);
    const closeChoice = (playMusic) => {
      if (playMusic) audio.play().catch(() => musicPlayer.classList.add('has-error'));
      else audio.pause();
      document.body.classList.add('choice-made');
      choiceGate.classList.add('is-closing');
      window.setTimeout(() => choiceGate.remove(), 520);
    };
    choiceGate.querySelector('.music-choice-start').addEventListener('click', () => closeChoice(true));
    choiceGate.querySelector('.music-choice-silent').addEventListener('click', () => closeChoice(false));
  }

  const envelope = document.querySelector('.envelope-trigger');
  const openHint = document.querySelector('.open-hint');
  const openCard = () => {
    page.classList.add('is-open');
    envelope?.setAttribute('aria-expanded', 'true');
    if (openHint) openHint.textContent = 'Tu mensaje está listo';
  };
  envelope?.addEventListener('click', openCard);
  envelope?.addEventListener('keydown', (event) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      openCard();
    }
  });

  document.querySelector('.replay-button')?.addEventListener('click', () => {
    page.classList.remove('is-open');
    envelope?.setAttribute('aria-expanded', 'false');
    if (openHint) openHint.textContent = 'Toca el sobre para abrirlo';
  });

  const photo = document.querySelector('[data-photo]');
  const photoPlaceholder = document.querySelector('.photo-placeholder');
  if (data.photo && photo) {
    photo.src = data.photo;
    photo.classList.add('has-photo');
    photoPlaceholder?.classList.add('is-hidden');
  }
  const canvas = document.querySelector('#particle-canvas');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (canvas && !reducedMotion) {
    const ctx = canvas.getContext('2d');
    const particles = [];
    const symbols = ['✦', '✧', '·', '♡', '•'];
    const colors = data.type === 'romantic'
      ? ['#fff5f7', '#ffc6d6', '#f7a7bd']
      : ['#ffffff', '#fff3c9', '#f5d8ff'];
    let width = 0;
    let height = 0;

    const resize = () => {
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width * ratio;
      canvas.height = height * ratio;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    };
    const makeParticle = (initial = false) => {
      const depth = .12 + Math.random() * .88;
      return {
        x: Math.random() * width,
        y: initial ? Math.random() * height : -30,
        depth,
        size: 5 + depth * 17,
        speed: .18 + depth * 1.25,
        sway: .4 + Math.random() * .8,
        phase: Math.random() * Math.PI * 2,
        rotation: Math.random() * Math.PI,
        spin: (Math.random() - .5) * .015,
        opacity: .10 + depth * .75,
        blur: (1 - depth) * 2.6,
        symbol: symbols[Math.floor(Math.random() * symbols.length)],
        color: colors[Math.floor(Math.random() * colors.length)]
      };
    };
    const seed = () => {
      particles.length = 0;
      const count = Math.min(96, Math.max(58, Math.floor(width / 17)));
      for (let i = 0; i < count; i += 1) particles.push(makeParticle(true));
    };
    const draw = (time) => {
      ctx.clearRect(0, 0, width, height);
      particles.forEach((particle) => {
        particle.y += particle.speed;
        particle.x += Math.sin(time * .0005 + particle.phase) * particle.sway * .18;
        particle.rotation += particle.spin;
        if (particle.y > height + 30) Object.assign(particle, makeParticle(false));
        ctx.save();
        ctx.globalAlpha = particle.opacity;
        ctx.fillStyle = particle.color;
        ctx.font = `${particle.size}px Georgia, serif`;
        ctx.filter = `blur(${particle.blur}px)`;
        ctx.translate(particle.x, particle.y);
        ctx.rotate(particle.rotation);
        ctx.fillText(particle.symbol, 0, 0);
        ctx.restore();
      });
      requestAnimationFrame(draw);
    };
    resize();
    seed();
    window.addEventListener('resize', () => { resize(); seed(); });
    requestAnimationFrame(draw);
  }
})();
