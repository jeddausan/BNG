import type { LiveShow } from '../sim/types';

/** Yah's recorded announcements. Files are `public/voice/<id>.mp3`; add an id here only once its file exists. */
export const VOICE = {
  welcome: 'Crib ni Yah! Tropa, pasok. Plastik, labas!',
  ligtas: 'Ligtas Challenge na!',
  nomination: 'Nomination night na.',
  pasado: 'Pasado!',
  bagsak: 'Awit, yah!',
} as const;
export type VoiceId = keyof typeof VOICE;
/** What Yah says when a live event opens, if there is a recording for it. */
export function cueOf(l: Pick<LiveShow, 'kind' | 'challenge'>): VoiceId | null {
  if (l.kind === 'welcome' || l.kind === 'nomination') return l.kind; return l.kind === 'challenge' && l.challenge?.kind === 'immunity' ? 'ligtas' : null;
}
