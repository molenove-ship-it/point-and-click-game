// THE KEEPER'S LAST LIGHT — tiny synthesised sounds (WebAudio, no audio
// files, no network). The context is created on the first user gesture, so
// browsers that block autoplay stay silent until the player acts.
let context = null;

function audio() {
  if (context === null) {
    try {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      context = new AudioContext();
    } catch {
      context = false;
    }
  }
  return context || null;
}

function tone(frequency, seconds, type, gainValue, when = 0) {
  const ctx = audio();
  if (!ctx) return;
  if (ctx.state === 'suspended') void ctx.resume();
  const oscillator = ctx.createOscillator();
  const gain = ctx.createGain();
  oscillator.type = type;
  oscillator.frequency.value = frequency;
  const start = ctx.currentTime + when;
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(gainValue, start + 0.01);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + seconds);
  oscillator.connect(gain).connect(ctx.destination);
  oscillator.start(start);
  oscillator.stop(start + seconds + 0.05);
}

/** One named sound effect. */
export function playSound(name) {
  switch (name) {
    case 'select':
      tone(520, 0.05, 'triangle', 0.08);
      break;
    case 'deny':
      tone(180, 0.12, 'square', 0.06);
      break;
    case 'tick':
      tone(880, 0.04, 'sine', 0.05);
      tone(660, 0.04, 'sine', 0.05, 0.12);
      break;
    case 'unlock':
      tone(330, 0.08, 'triangle', 0.1);
      tone(495, 0.12, 'triangle', 0.1, 0.09);
      break;
    case 'caw':
      tone(700, 0.09, 'square', 0.06);
      tone(520, 0.14, 'square', 0.06, 0.1);
      break;
    case 'light':
      tone(523, 0.1, 'sine', 0.09);
      tone(659, 0.1, 'sine', 0.09, 0.08);
      tone(784, 0.2, 'sine', 0.09, 0.16);
      break;
    case 'take':
      tone(784, 0.08, 'triangle', 0.1);
      break;
    case 'win':
      tone(523, 0.14, 'sine', 0.1);
      tone(659, 0.14, 'sine', 0.1, 0.12);
      tone(784, 0.14, 'sine', 0.1, 0.24);
      tone(1046, 0.3, 'sine', 0.1, 0.36);
      break;
    default:
      break;
  }
}
