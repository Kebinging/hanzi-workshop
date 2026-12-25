import { afterEach, describe, expect, it, vi } from 'vitest';
import { pickVoice } from './effects';

const v = (lang: string, localService = true) => ({ lang, localService });

describe('pickVoice', () => {
  it('prefers mainland Mandarin, including Android underscore codes', () => {
    expect(pickVoice([v('en-US'), v('zh-TW'), v('zh_CN')])?.lang).toBe('zh_CN');
    expect(pickVoice([v('en-US'), v('zh-TW')])?.lang).toBe('zh-TW');
  });
  it('never uses an online voice or Cantonese', () => {
    expect(pickVoice([v('zh-CN', false), v('zh-HK'), v('yue-HK')])).toBeUndefined();
  });
});

describe('say', () => {
  afterEach(() => { vi.unstubAllGlobals(); vi.useRealTimers(); vi.resetModules(); });

  async function load(speak: (u: { text: string; rate: number }) => void) {
    vi.useFakeTimers();
    vi.stubGlobal('window', { speechSynthesis: { getVoices: () => [v('zh-CN')], cancel: () => undefined, speak } });
    vi.stubGlobal('SpeechSynthesisUtterance', class { text: string; constructor(text: string) { this.text = text; } });
    vi.resetModules();
    const effects = await import('./effects');
    effects.setEffectPrefs({ effects: false, speech: false });
    return effects;
  }

  it('speaks when asked, at the given speed, even with "Say answers aloud" off', async () => {
    const said: [string, number][] = [];
    const { say, autoSay } = await load((u) => said.push([u.text, u.rate]));
    for (const go of [() => say('你好'), () => say('你好', 0, 0.55), () => autoSay('再见')]) { go(); vi.runAllTimers(); }
    expect(said).toEqual([['你好', 0.85], ['你好', 0.55]]);
  });
  it('survives a voice that fails', async () => {
    const { say } = await load(() => { throw new Error('no speech'); });
    say('你好');
    expect(() => vi.runAllTimers()).not.toThrow();
  });
});
