export function createAudioContext(state) {
  if (!state.audioContext) {
    state.audioContext = new (window.AudioContext || window.webkitAudioContext)();
  }
  if (state.audioContext.state === 'suspended') {
    state.audioContext.resume();
  }
  return state.audioContext;
}

export function playChime(state) {
  if (state.muted) return;
  const ctx = createAudioContext(state);
  const now = ctx.currentTime;

  const osc1 = ctx.createOscillator();
  const osc2 = ctx.createOscillator();
  const gain = ctx.createGain();

  osc1.type = 'sine';
  osc2.type = 'triangle';
  osc1.frequency.setValueAtTime(880, now);
  osc2.frequency.setValueAtTime(1320, now);
  osc1.frequency.exponentialRampToValueAtTime(1760, now + 0.3);
  osc2.frequency.exponentialRampToValueAtTime(2640, now + 0.3);

  gain.gain.setValueAtTime(0.15, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.5);

  osc1.connect(gain);
  osc2.connect(gain);
  gain.connect(ctx.destination);

  osc1.start(now);
  osc2.start(now);
  osc1.stop(now + 0.5);
  osc2.stop(now + 0.5);
}

export function playThud(state) {
  if (state.muted) return;
  const ctx = createAudioContext(state);
  const now = ctx.currentTime;

  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = 'sine';
  osc.frequency.setValueAtTime(120, now);
  osc.frequency.exponentialRampToValueAtTime(40, now + 0.2);

  gain.gain.setValueAtTime(0.2, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.3);

  osc.connect(gain);
  gain.connect(ctx.destination);

  osc.start(now);
  osc.stop(now + 0.3);
}

export function playHintChime(state) {
  if (state.muted) return;
  const ctx = createAudioContext(state);
  const now = ctx.currentTime;

  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = 'sine';
  osc.frequency.setValueAtTime(660, now);
  osc.frequency.setValueAtTime(880, now + 0.1);
  osc.frequency.setValueAtTime(1100, now + 0.2);

  gain.gain.setValueAtTime(0.1, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.4);

  osc.connect(gain);
  gain.connect(ctx.destination);

  osc.start(now);
  osc.stop(now + 0.4);
}

export function playSceneComplete(state) {
  if (state.muted) return;
  const ctx = createAudioContext(state);
  const now = ctx.currentTime;

  const notes = [523.25, 659.25, 783.99, 1046.5];
  notes.forEach((freq, i) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const noteTime = now + i * 0.15;

    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, noteTime);

    gain.gain.setValueAtTime(0.12, noteTime);
    gain.gain.exponentialRampToValueAtTime(0.001, noteTime + 0.6);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(noteTime);
    osc.stop(noteTime + 0.6);
  });
}

export function playWinFanfare(state) {
  if (state.muted) return;
  const ctx = createAudioContext(state);
  const now = ctx.currentTime;

  const melody = [
    { freq: 523.25, dur: 0.2 },
    { freq: 659.25, dur: 0.2 },
    { freq: 783.99, dur: 0.2 },
    { freq: 1046.5, dur: 0.3 },
    { freq: 783.99, dur: 0.2 },
    { freq: 1046.5, dur: 0.4 },
    { freq: 1318.5, dur: 0.3 },
    { freq: 1568, dur: 0.6 },
  ];

  melody.forEach((note, i) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const noteTime = now + i * 0.18;

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(note.freq, noteTime);

    gain.gain.setValueAtTime(0.15, noteTime);
    gain.gain.exponentialRampToValueAtTime(0.001, noteTime + note.dur + 0.2);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(noteTime);
    osc.stop(noteTime + note.dur + 0.2);
  });

  const chordNotes = [523.25, 659.25, 783.99, 1046.5];
  chordNotes.forEach((freq, i) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const chordTime = now + melody.length * 0.18 + 0.1;

    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, chordTime);

    gain.gain.setValueAtTime(0.08, chordTime);
    gain.gain.exponentialRampToValueAtTime(0.001, chordTime + 1.5);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(chordTime);
    osc.stop(chordTime + 1.5);
  });
}

export function toggleMute(state) {
  state.muted = !state.muted;
  if (state.muted && state.audioContext) {
    state.audioContext.suspend();
  } else if (!state.muted && state.audioContext) {
    state.audioContext.resume();
  }
  return state.muted;
}