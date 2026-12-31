/**
 * Original score for Crib ni Yah!, written as data and played by src/ui/audio.ts. No samples and no borrowed tunes.
 *
 * Bars are separated by "|".
 * - `chords`: one chord per bar.
 * - `mel`: tokens share the bar equally. "E5" plays, "-" holds, "." rests.
 * - `pat` on a chord track, 16 steps: "x" whole chord, "r" low root, "f" low fifth, "1".."6" chord tones going up, "-" holds, "." rests.
 * - `pat` on a drum, 16 steps: "x" hit, "o" soft hit, "." rest. One bar repeats; several bars cycle.
 * - `pass`: play only on the first (0) or second (1) time through, so a loop does not wear out.
 */
export type SceneId = 'opening' | 'entrance' | 'daily' | 'funny' | 'chismis' | 'romance' | 'confession' | 'argument' | 'nomination' | 'eviction' | 'challenge' | 'winner';
export type Voice = 'guitar' | 'uke' | 'piano' | 'epiano' | 'strings' | 'pizz' | 'bass' | 'pulse' | 'lead' | 'flute' | 'bell' | 'brass';
export type Drum = 'kick' | 'snare' | 'clap' | 'hat' | 'shaker' | 'snap' | 'heart' | 'taiko' | 'crash' | 'crackle';
export interface Track { v: Voice; mel?: string; pat?: string; oct?: number; vol: number; pass?: 0 | 1 }
export interface Beat { d: Drum; pat: string; vol: number; pass?: 0 | 1 }
export interface Theme { name: string; style: string; bpm: number; swing?: number; reverb: number; gain: number; chords: string; tracks: Track[]; beats: Beat[] }

export const THEMES: Record<SceneId, Theme> = {
  opening: {
    name: 'Bukas ang Crib', style: 'Upbeat Filipino pop', bpm: 112, reverb: 0.16, gain: 0.42,
    chords: 'G|D|Em|C|G|D|C|D',
    tracks: [
      { v: 'uke', pat: 'x..xx.x.x..xx.x.', oct: 4, vol: 0.3 },
      { v: 'bass', pat: 'r-....r-r-..f-..', oct: 2, vol: 0.6 },
      { v: 'lead', vol: 0.3, mel: 'B4 - D5 D5 - B4 A4 G4|A4 - - F#4 A4 - . .|B4 - D5 D5 - E5 D5 B4|C5 - - E5 D5 - C5 B4|B4 - D5 G5 - F#5 D5 B4|A4 - F#4 A4 D5 - - .|E5 - D5 C5 - B4 C5 D5|D5 - - - A4 B4 D5 .' },
      { v: 'bell', vol: 0.14, pass: 1, pat: '....3.4.....5.4.', oct: 5 },
    ],
    beats: [{ d: 'kick', pat: 'x.....x.x.......', vol: 0.8 }, { d: 'clap', pat: '....x.......x...', vol: 0.4 }, { d: 'shaker', pat: 'xoxoxoxoxoxoxoxo', vol: 0.16 }],
  },
  entrance: {
    name: 'Pasok, Lods!', style: 'Energetic celebratory pop', bpm: 126, reverb: 0.14, gain: 0.4,
    chords: 'F|G|Em|Am|F|G|C|C',
    tracks: [
      { v: 'brass', pat: 'x..x..x.....x.x.', oct: 4, vol: 0.2 },
      { v: 'bass', pat: 'r.r.r.r.r.r.f.f.', oct: 2, vol: 0.55 },
      { v: 'lead', vol: 0.3, mel: 'A4 . C5 . F5 E5 . C5|D5 . B4 . G4 . A4 B4|B4 . G4 . E5 D5 . B4|C5 - - . A4 C5 D5 E5|F5 . F5 . E5 D5 . C5|D5 . D5 . G5 - F5 D5|E5 - - C5 - G4 C5 E5|G5 - - - . . . .' },
      { v: 'bell', vol: 0.12, pass: 1, pat: '1.2.3.4.5.4.3.2.', oct: 5 },
    ],
    beats: [{ d: 'kick', pat: 'x...x...x...x...', vol: 0.85 }, { d: 'clap', pat: '....x.......x..o', vol: 0.5 }, { d: 'hat', pat: '..x...x...x...x.', vol: 0.25 }, { d: 'crash', pat: 'x...............|................|................|................', vol: 0.22 }],
  },
  daily: {
    name: 'Tambay Lang', style: 'Chill lo-fi, acoustic', bpm: 78, swing: 0.16, reverb: 0.2, gain: 0.5,
    chords: 'Fmaj7|Em7|Dm7|Cmaj7|Fmaj7|Em7|Am7|G7',
    tracks: [
      { v: 'epiano', pat: 'x-----..x---....', oct: 4, vol: 0.28 },
      { v: 'guitar', pat: '..1.3.2...4.3...', oct: 4, vol: 0.34 },
      { v: 'bass', pat: 'r---..r-f---....', oct: 2, vol: 0.55 },
      { v: 'guitar', vol: 0.42, pass: 1, mel: '. . A4 C5 - E5 - .|D5 - B4 - . . . .|. . F4 A4 - C5 - .|B4 - G4 - . . . .|. . A4 C5 - E5 G5 -|E5 - D5 B4 - . . .|. C5 - B4 - A4 - G4|A4 - B4 - . . . .' },
    ],
    beats: [{ d: 'kick', pat: 'x......x..x.....', vol: 0.65 }, { d: 'snare', pat: '....x.......x...', vol: 0.26 }, { d: 'hat', pat: 'x.x.x.xox.x.x.x.', vol: 0.12 }, { d: 'crackle', pat: 'x...............', vol: 0.1 }],
  },
  funny: {
    name: 'Kanal Moments', style: 'Playful pizzicato, quirky beats', bpm: 118, reverb: 0.12, gain: 0.8,
    chords: 'C|C|G7|G7|C|F|G7|C',
    tracks: [
      { v: 'pizz', pat: 'r...x...f...x...', oct: 4, vol: 0.42 },
      { v: 'pizz', vol: 0.6, mel: 'C5 . E5 . D#5 E5 . G4|A4 . G4 . E4 . . .|D5 . F5 . E5 F5 . B4|D5 . B4 . G4 . . .|C5 . E5 . D#5 E5 . G5|A5 . F5 . C5 . A4 .|B4 D5 G4 B4 F4 . G4 .|C5 . G4 . C4 . . .' },
      { v: 'bell', vol: 0.14, pass: 1, mel: '. . . . . . . .|. . . . E6 . D#6 E6|. . . . . . . .|. . . . B5 . A#5 B5|. . . . . . . .|. . . . C6 . A5 .|. . . . . . . .|. . . . E6 G6 C7 .' },
    ],
    beats: [{ d: 'kick', pat: 'x.......x.......', vol: 0.45 }, { d: 'snap', pat: '....x.......x.x.', vol: 0.35 }, { d: 'shaker', pat: '..o...o...o...o.', vol: 0.15 }],
  },
  chismis: {
    name: 'Marites Tiptoe', style: 'Light sneaky comedy', bpm: 96, swing: 0.2, reverb: 0.16, gain: 0.68,
    chords: 'Am|Am|Dm|E7|Am|F|E7|Am',
    tracks: [
      { v: 'bass', pat: 'r...f...r...f...', oct: 2, vol: 0.6 },
      { v: 'pizz', pat: '....x.......x...', oct: 4, vol: 0.3 },
      { v: 'flute', vol: 0.3, mel: 'A4 . C5 . B4 . G#4 .|A4 . E4 . . . . .|D4 . F4 . E4 . D4 .|E4 . G#4 . B4 . . .|A4 . C5 . E5 . D#5 .|C5 . A4 . F4 . . .|E4 F4 G#4 . B4 . D5 .|C5 . A4 . . . A3 .' },
      { v: 'pizz', vol: 0.3, pass: 1, mel: '. . . . . . . .|. . . . A5 G#5 A5 .|. . . . . . . .|. . . . . B5 G#5 E5|. . . . . . . .|. . . . . C6 A5 F5|. . . . . . . .|. . . . E5 . A5 .' },
    ],
    beats: [{ d: 'snap', pat: '....x.......x...', vol: 0.4 }, { d: 'shaker', pat: 'o.o.o.o.o.o.o.oo', vol: 0.12 }],
  },
  romance: {
    name: 'Kilig Sessions', style: 'Soft OPM-style acoustic', bpm: 72, reverb: 0.28, gain: 0.45,
    chords: 'Dadd9|A|Bm7|G|D|A|G|A7',
    tracks: [
      { v: 'guitar', pat: 'r.1.2.3.4.3.2.1.', oct: 4, vol: 0.5 },
      { v: 'strings', pat: 'x---------------', oct: 4, vol: 0.12, pass: 1 },
      { v: 'bass', pat: 'r-------f-----..', oct: 2, vol: 0.35 },
      { v: 'flute', vol: 0.26, mel: 'F#4 - A4 - D5 - C#5 D5|C#5 - - A4 E4 - - .|D5 - C#5 B4 - A4 F#4 -|B4 - - - . A4 B4 D5|F#5 - E5 D5 - A4 D5 -|E5 - - C#5 - A4 - .|B4 - D5 - G5 - F#5 E5|E5 - - - C#5 - - .' },
    ],
    beats: [{ d: 'shaker', pat: 'o...o...o...o...', vol: 0.1 }],
  },
  confession: {
    name: 'Sa Trono ng Chismis', style: 'Piano, ambient strings', bpm: 62, reverb: 0.42, gain: 0.45,
    chords: 'Cm|Ab|Eb|Bb|Cm|Ab|Fm|G',
    tracks: [
      { v: 'strings', pat: 'x---------------', oct: 3, vol: 0.18 },
      { v: 'piano', pat: 'r...1...2...3...', oct: 4, vol: 0.34 },
      { v: 'piano', vol: 0.5, mel: 'G4 - Eb5 - D5 - C5 -|C5 - - - Ab4 - - -|Bb4 - - - G4 - Bb4 -|D5 - - - - - . .|Eb5 - - D5 C5 - G4 -|Ab4 - - - C5 - - -|Ab4 - G4 - F4 - Ab4 -|G4 - - - - - - -' },
    ],
    beats: [],
  },
  argument: {
    name: 'Init ng Ulo', style: 'Tense cinematic pulses', bpm: 104, reverb: 0.24, gain: 0.42,
    chords: 'Dm|Dm|Bb|A|Dm|Gm|Bb|A',
    tracks: [
      { v: 'pulse', pat: 'r.r.r.r.r.r.r.r.', oct: 2, vol: 0.4 },
      { v: 'strings', pat: 'x---....x---....', oct: 4, vol: 0.17 },
      { v: 'strings', vol: 0.16, pass: 1, mel: 'D5 D5 D5 . F5 - E5 -|D5 D5 D5 . A4 - - -|D5 D5 D5 . F5 - D5 -|C#5 - - - E5 - - -|D5 D5 D5 . F5 - E5 -|D5 - Bb4 - G4 - Bb4 -|F5 - - - D5 - - -|C#5 - - - A4 - - -' },
    ],
    beats: [{ d: 'taiko', pat: 'x.....x...x.....|x.....x...x.x.xx', vol: 0.8 }, { d: 'hat', pat: 'x.xxx.xxx.xxx.xx', vol: 0.1 }],
  },
  nomination: {
    name: 'Sino ang Isusulat Mo', style: 'Dark suspense, heartbeat', bpm: 60, reverb: 0.45, gain: 0.42,
    chords: 'Em|Em|C|B|Em|Am|C|B',
    tracks: [
      { v: 'strings', pat: 'x---------------', oct: 3, vol: 0.16 },
      { v: 'bass', pat: 'r-------------..', oct: 2, vol: 0.4 },
      { v: 'bell', vol: 0.16, mel: 'B5 - . . . . . .|. . . . G5 - F#5 -|E5 - . . . . . .|. . . . D#5 - - -|B5 - . . . . G5 -|A5 - . . . . . .|. . . . G5 - E5 -|F#5 - - - . . . .' },
      { v: 'pulse', pat: '........r.r.r.r.', oct: 2, vol: 0.16, pass: 1 },
    ],
    beats: [{ d: 'heart', pat: 'x..o....x..o....', vol: 0.95 }],
  },
  eviction: {
    name: 'Huling Yakap', style: 'Emotional piano and strings', bpm: 66, reverb: 0.38, gain: 0.45,
    chords: 'Em|C|G|D|Em|C|Am|D',
    tracks: [
      { v: 'piano', pat: 'r.1.2.3.4.3.2.1.', oct: 4, vol: 0.32 },
      { v: 'strings', pat: 'x---------------', oct: 4, vol: 0.16 },
      { v: 'piano', vol: 0.52, pass: 0, mel: 'B4 - - E5 D5 - B4 -|G4 - - - E4 - G4 -|B4 - - D5 - - B4 -|A4 - - - - - . .|G5 - - F#5 E5 - B4 -|E5 - D5 - C5 - G4 -|A4 - C5 - E5 - D5 C5|D5 - - - A4 - - -' },
      { v: 'strings', vol: 0.24, pass: 1, mel: 'B4 - - E5 D5 - B4 -|G4 - - - E4 - G4 -|B4 - - D5 - - B4 -|A4 - - - - - - -|G5 - - F#5 E5 - B4 -|E5 - D5 - C5 - G4 -|A4 - C5 - E5 - D5 C5|D5 - - - - - - -' },
    ],
    beats: [],
  },
  challenge: {
    name: 'Laban o Bawi', style: 'Energetic electronic percussion', bpm: 138, reverb: 0.1, gain: 0.42,
    chords: 'Em|Em|C|D|Em|Em|C|B',
    tracks: [
      { v: 'pulse', pat: 'r.rr..r.r.rr..f.', oct: 2, vol: 0.42 },
      { v: 'lead', pat: '1.3.2.4.3.5.4.2.', oct: 4, vol: 0.13 },
      { v: 'lead', vol: 0.26, pass: 1, mel: 'E5 . E5 G5 . E5 D5 .|E5 . B4 . D5 . B4 .|C5 . C5 E5 . C5 G4 .|D5 . F#5 . A5 . F#5 .|E5 . E5 G5 . B5 A5 .|G5 . E5 . D5 . B4 .|C5 . E5 . G5 . E5 .|F#5 . D#5 . B4 . . .' },
    ],
    beats: [{ d: 'kick', pat: 'x...x...x...x...', vol: 0.9 }, { d: 'snare', pat: '....x.......x..o|....x..o....x.xx', vol: 0.35 }, { d: 'hat', pat: 'x.xxx.xxx.xxx.xx', vol: 0.2 }, { d: 'taiko', pat: '...x..x....x..x.', vol: 0.4 }],
  },
  winner: {
    name: 'Ikaw ang Big Winner', style: 'Grand orchestral pop', bpm: 92, reverb: 0.34, gain: 0.38,
    chords: 'D|A|Bm|G|D|G|A|D',
    tracks: [
      { v: 'strings', pat: 'x---x---x---x-x-', oct: 4, vol: 0.15 },
      { v: 'bass', pat: 'r---r---r---f---', oct: 2, vol: 0.5 },
      { v: 'brass', vol: 0.3, mel: 'D5 - A4 D5 F#5 - - E5|E5 - C#5 E5 A5 - - -|B5 - A5 F#5 - D5 E5 F#5|G5 - - F#5 E5 - D5 -|F#5 - D5 F#5 A5 - - F#5|G5 - B5 - A5 - G5 -|E5 - F#5 G5 A5 - C#6 -|D6 - - - - - . .' },
      { v: 'bell', pat: '1.2.3.4.5.4.3.2.', oct: 5, vol: 0.1 },
    ],
    beats: [{ d: 'taiko', pat: 'x.......x.....xx', vol: 0.8 }, { d: 'kick', pat: 'x...x...x...x...', vol: 0.5 }, { d: 'clap', pat: '....x.......x...', vol: 0.3 }, { d: 'crash', pat: 'x...............|................|................|................', vol: 0.4 }],
  },
};
export const SCENES: [SceneId, string][] = [
  ['opening', 'House opening'], ['entrance', 'Pasok ng housemates'], ['daily', 'Araw-araw sa bahay'], ['funny', 'Kulitan'], ['chismis', 'Chismisan'], ['romance', 'Kiligan'],
  ['confession', 'Emotional confession'], ['argument', 'Awayan'], ['nomination', 'Nomination'], ['eviction', 'Eviction'], ['challenge', 'Challenge'], ['winner', 'Big Winner'],
];

export interface NoteEvent { at: number; len: number; midi: number; v: Voice; vol: number }
export interface HitEvent { at: number; d: Drum; vol: number }
/** Times are in beats from the start of the bar. */
export interface Bar { notes: NoteEvent[]; hits: HitEvent[] }

const PC: Record<string, number> = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
const QUALITY: Record<string, number[]> = { '': [0, 4, 7], m: [0, 3, 7], '7': [0, 4, 7, 10], maj7: [0, 4, 7, 11], m7: [0, 3, 7, 10], add9: [0, 2, 4, 7] };
const pc = (l: string, acc: string) => PC[l] + (acc === '#' ? 1 : acc === 'b' ? -1 : 0);
export function noteOf(name: string): number { const m = /^([A-G])([#b]?)(\d)$/.exec(name); if (!m) throw new Error(`Bad note: ${name}`); return pc(m[1], m[2]) + 12 * (+m[3] + 1); }
export function chordOf(name: string) { const m = /^([A-G])([#b]?)(.*)$/.exec(name), q = m && QUALITY[m[3]]; if (!m || !q) throw new Error(`Bad chord: ${name}`); const root = (pc(m[1], m[2]) + 12) % 12; return { root, pcs: q.map((i) => (root + i) % 12) }; }

function compile(t: Theme, bar: number, pass: number): Bar {
  const chords = t.chords.split('|'), c = chordOf(chords[bar]), notes: NoteEvent[] = [], hits: HitEvent[] = [];
  const swing = (step: number) => step / 4 + (t.swing && step % 4 === 2 ? t.swing / 2 : 0);
  for (const k of t.tracks) {
    if (k.pass !== undefined && k.pass !== pass) continue;
    if (k.mel) {
      const tok = k.mel.split('|')[bar].trim().split(/\s+/), u = 4 / tok.length;
      tok.forEach((x, i) => { if (x === '-' || x === '.') return; let n = 1; while (tok[i + n] === '-') n++; const at = i * u; notes.push({ at: at + (t.swing && at % 1 === 0.5 ? t.swing / 2 : 0), len: n * u, midi: noteOf(x), v: k.v, vol: k.vol }); });
    }
    if (k.pat) {
      // Chord tones stay inside one octave above the track's base, so changes move by small steps.
      const base = 12 * ((k.oct ?? 4) + 1) - 5, tones = c.pcs.map((p) => base + ((p - base) % 12 + 12) % 12).sort((a, b) => a - b), low = 36 + c.root, root = low > 43 ? low - 12 : low;
      [...k.pat].forEach((x, i) => {
        if (x === '-' || x === '.') return; let n = 1; while (k.pat![i + n] === '-') n++; const at = swing(i), len = n / 4, add = (midi: number, vol = k.vol) => notes.push({ at, len, midi, v: k.v, vol });
        if (x === 'x') tones.forEach((m) => add(m)); else if (x === 'r') add(root); else if (x === 'f') add(root + 7 > 47 ? root - 5 : root + 7); else { const d = +x - 1; add(tones[d % tones.length] + 12 * Math.floor(d / tones.length)); }
      });
    }
  }
  for (const b of t.beats) { if (b.pass !== undefined && b.pass !== pass) continue; const p = b.pat.split('|'); [...p[bar % p.length]].forEach((x, i) => { if (x !== '.') hits.push({ at: swing(i), d: b.d, vol: b.vol * (x === 'o' ? 0.5 : 1) }); }); }
  return { notes, hits };
}
const compiled = new Map<SceneId, Bar[]>();
/** Every bar of a theme: the first time through, then the second. */
export function score(id: SceneId): Bar[] {
  let s = compiled.get(id); if (!s) { const t = THEMES[id], n = t.chords.split('|').length; s = [0, 1].flatMap((p) => Array.from({ length: n }, (_, b) => compile(t, b, p))); compiled.set(id, s); } return s;
}
