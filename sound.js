(() => {
  const files = {
    shuffle: 'card-shuffle', deal: 'card-slide-1', reveal: 'card-place-1',
    fold: 'card-slide-1', call: 'chip-lay-1', raise: 'chips-stack-1',
    check: 'chips-collide-1', win: 'chips-stack-1'
  };
  let enabled = true, context, unlocked = false;
  const buffers = new Map();
  try { enabled = localStorage.getItem('holdem-sound') !== 'off'; } catch (_) {}
  function updateButton() {
    const button = document.getElementById('soundToggle');
    button.textContent = enabled ? '音效 开' : '音效 关';
    button.setAttribute('aria-pressed', String(enabled));
  }
  function unlock() {
    if (!enabled) return;
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return;
    if (!context) {
      context = new AudioContextClass();
      for (const file of new Set(Object.values(files))) {
        const promise = fetch('./audio/' + file + '.mp3')
          .then(response => { if (!response.ok) throw new Error('Audio unavailable'); return response.arrayBuffer(); })
          .then(data => context.decodeAudioData(data)).catch(() => null);
        buffers.set(file, promise);
      }
    }
    context.resume().then(() => { unlocked = true; }).catch(() => {});
  }
  window.playSfx = function(name) {
    if (!enabled || !unlocked || !context || context.state !== 'running') return;
    const pending = buffers.get(files[name]);
    if (!pending) return;
    pending.then(buffer => {
      if (!buffer || !enabled || context.state !== 'running') return;
      const source = context.createBufferSource(), gain = context.createGain();
      source.buffer = buffer;
      gain.gain.value = name === 'check' ? .22 : .38;
      source.connect(gain).connect(context.destination);
      source.start();
    }).catch(() => {});
  };
  document.addEventListener('pointerdown', unlock, { capture: true });
  document.addEventListener('touchend', unlock, { capture: true });
  document.addEventListener('click', unlock, { capture: true });
  document.addEventListener('keydown', unlock, { capture: true });
  document.getElementById('soundToggle').addEventListener('click', () => {
    enabled = !enabled;
    try { localStorage.setItem('holdem-sound', enabled ? 'on' : 'off'); } catch (_) {}
    updateButton();
    if (enabled) { unlock(); window.playSfx('check'); }
  });
  updateButton();
})();
