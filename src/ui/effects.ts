import { useSyncExternalStore } from 'react';

/**
 * Sounds, vibration and spoken Chinese. Everything is made on the phone: the sounds are synthesised
 * and speech uses only voices installed on the device, so nothing needs the network.
 */
let prefs = { effects: true, speech: true };
export function setEffectPrefs(p: { effects: boolean; speech: boolean }) {
  prefs = p;
  if (!p.speech) stopSpeaking();
}

export type Sound = 'tap' | 'correct' | 'wrong' | 'finish';
// [frequency Hz, start s, length s, volume]
const NOTES: Record<Sound, [number, number, number, number][]> = {
  tap: [[520, 0, 0.05, 0.14]],
  correct: [[659, 0, 0.14, 0.32], [988, 0.09, 0.3, 0.32]],
  wrong: [[294, 0, 0.16, 0.34], [220, 0.11, 0.26, 0.34]],
  finish: [[523, 0, 0.18, 0.28], [659, 0.11, 0.18, 0.28], [784, 0.22, 0.18, 0.28], [1047, 0.33, 0.55, 0.32]],
};
const BUZZ: Record<Sound, number | number[]> = { tap: 8, correct: 18, wrong: [30, 50, 30], finish: [20, 60, 20, 60, 40] };

let ctx: AudioContext | null = null;

export function play(sound: Sound) {
  if (!prefs.effects) return;
  try { navigator.vibrate?.(BUZZ[sound]); } catch { /* no vibration: fine */ }
  try {
    ctx ??= new AudioContext();
    if (ctx.state !== 'running') void ctx.resume().catch(() => undefined);
    const t0 = ctx.currentTime + 0.005;
    for (const [freq, at, len, vol] of NOTES[sound]) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.0001, t0 + at);
      gain.gain.exponentialRampToValueAtTime(vol, t0 + at + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, t0 + at + len);
      osc.connect(gain).connect(ctx.destination);
      osc.start(t0 + at);
      osc.stop(t0 + at + len + 0.02);
    }
  } catch { /* sound is a bonus: never break an answer over it */ }
}

// ---------------- Speech ----------------

type VoiceInfo = Pick<SpeechSynthesisVoice, 'lang' | 'localService'>;
/** An installed Mandarin voice, mainland first. Online voices are refused: the app stays offline. */
export function pickVoice<V extends VoiceInfo>(voices: readonly V[]): V | undefined {
  const lang = (v: V) => v.lang.replace('_', '-').toLowerCase();
  const local = voices.filter((v) => v.localService);
  return local.find((v) => /^(zh-cn|zh-hans|cmn-cn|cmn-hans)/.test(lang(v)))
    ?? local.find((v) => /^(zh|cmn|zh-tw|cmn-tw|zh-sg)$/.test(lang(v)));
}

const synth = typeof window !== 'undefined' && 'speechSynthesis' in window ? window.speechSynthesis : null;
const voice = () => (synth ? pickVoice(synth.getVoices()) : undefined);
let timer: ReturnType<typeof setTimeout> | undefined;

export function stopSpeaking() {
  clearTimeout(timer);
  synth?.cancel();
}

/** Say Chinese text now (`delayMs` lets an answer sound finish first). `rate`: 1 is the voice's normal speed. */
export function say(text: string, delayMs = 0, rate = 0.85) {
  stopSpeaking();
  const v = voice();
  if (!synth || !v || !text) return;
  timer = setTimeout(() => {
    try {
      const u = new SpeechSynthesisUtterance(text);
      u.voice = v;
      u.lang = v.lang;
      u.rate = rate;
      synth.speak(u);
    } catch { /* speech is a bonus: never break the screen over it */ }
  }, delayMs);
}

/** Say it only if "Say answers aloud" is on. */
export function autoSay(text: string) {
  if (prefs.speech) say(text, 450);
}

/** Whether this device can speak Mandarin offline (voices load late on Android). */
export function useCanSpeak(): boolean {
  return useSyncExternalStore(
    (cb) => { synth?.addEventListener?.('voiceschanged', cb); return () => synth?.removeEventListener?.('voiceschanged', cb); },
    () => !!voice(),
  );
}
