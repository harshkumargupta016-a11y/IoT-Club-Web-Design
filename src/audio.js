let audioContext = null;

export function playArcadeChime() {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!audioContext && AudioCtx) audioContext = new AudioCtx();
    if (audioContext && audioContext.state === "suspended") audioContext.resume();
    if (!audioContext) return;

    const now = audioContext.currentTime;
    const notes = [523.25, 659.25, 783.99, 1046.50];

    notes.forEach((freq, idx) => {
      const osc = audioContext.createOscillator();
      const gain = audioContext.createGain();
      const t = now + idx * 0.04;

      osc.type = "triangle";
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.12, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.12);

      osc.connect(gain).connect(audioContext.destination);
      osc.start(t);
      osc.stop(t + 0.12);
    });
  } catch {
    // AudioContext blocked or unsupported in current environment
  }
}
