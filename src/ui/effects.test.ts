import { describe, expect, it } from 'vitest';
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
