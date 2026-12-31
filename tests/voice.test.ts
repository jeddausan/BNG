import { describe, expect, it } from 'vitest'; import { cueOf, VOICE } from '../src/data/voice';
const files = Object.keys(import.meta.glob('../public/voice/*.mp3'));
describe('Yah voice', () => {
  it('has a recording for every line', () => { for (const id of Object.keys(VOICE)) expect(files, id).toContain(`../public/voice/${id}.mp3`); });
  it('speaks at the right events only', () => { const c = (kind: 'immunity' | 'reward') => cueOf({ kind: 'challenge', challenge: { id: 'takbo', kind, teams: [], rounds: [] } }); expect(cueOf({ kind: 'welcome' })).toBe('welcome'); expect(cueOf({ kind: 'nomination' })).toBe('nomination'); expect(c('immunity')).toBe('ligtas'); expect(c('reward')).toBeNull(); expect(cueOf({ kind: 'eviction' })).toBeNull(); });
});
