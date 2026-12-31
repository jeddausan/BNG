import type { Anim, Conversation, GameState, Housemate, IntentId, Memory, Rumor, SpokenLine, VoiceId } from '../sim/types';
import { chance, pick, rnd } from '../sim/rng';
import { H, NEG, dayOf, dominant, hourOf, inHouse, memoryStrength, recall, rel, partnerOf, warmth } from '../sim/social';
import { ADDRESS, BANK, PREFIX, SUFFIX, ULAM, VOICE_KEY, type Beat } from './bank';
import { CONFESS } from './confessions';
import { PUNISH, ruleById } from '../data/rules';

/**
 * Contextual dialogue. A conversation is planned as beats; each beat picks the least recently used line for the
 * speaker's voice, fills it from live state (relationship, memories, rumors, events) and may add light flavour.
 */
export interface Ctx { subject?: string; rumor?: Rumor; memory?: Memory; topic?: string; noun?: string }

const SLANG = /\b(charot|eme|luh|gagi|awit|kaloka|omsim|hala|naku|uy|beh|mhie|ante|lods|hoy|periodt|geng|matik|ekis|par|solid|yow)\b/i;
const SERIOUS = new Set(['deep', 'love', 'comfort', 'apologize', 'missing', 'mood', 'confront', 'argue']);

function choose(s: GameState, bank: Record<string, Beat>, beat: string, voice: VoiceId): string {
  const b = bank[beat]; if (!b) return '';
  const own = b[VOICE_KEY[voice]] ?? [], any = b.any ?? [];
  let best = '', bw = -1;
  const consider = (l: string, base: number) => {
    const last = s.lineUse[l];
    // Fresh lines score full weight; used lines recover slowly over about three in-game days.
    const fresh = last === undefined ? 1.6 : Math.min(1, (s.time - last) / 4320) ** 1.5 * 0.9 + 0.002;
    const w = base * fresh * (0.55 + rnd(s) * 0.9);
    if (w > bw) { bw = w; best = l; }
  };
  own.forEach((l) => consider(l, 1)); any.forEach((l) => consider(l, own.length ? 0.55 : 1));
  s.lineUse[best] = s.time;
  return best;
}

function address(s: GameState, me: Housemate, to: Housemate): string {
  const pool = ADDRESS[me.voice], w = warmth(s, me.id, to.id);
  if (to.age - me.age >= 9 && w > -10 && to.gender !== 'x' && chance(s, 0.6)) return `${to.gender === 'f' ? 'Ate' : 'Kuya'} ${to.nickname}`;
  if (pool.length && w > -5 && chance(s, 0.75)) return pick(s, pool);
  return to.nickname;
}

const PHRASE: Partial<Record<Memory['type'], string>> = {
  chat: 'kuwentuhan', joked: 'tawanan', gossiped: 'chismisan', flirted: 'landian', argued: 'away', comforted: 'pagdamay', apologized: 'pagbabati', complimented: 'papuri',
  roasted: 'asaran', allied: 'usapan', couple: 'pag-amin', rejected: 'pag-amin', exposed: 'pagkalat ng chismis', breakup: 'hiwalayan', hugged: 'yakapan', deeptalk: 'seryosong usapan', party: 'party', cooked: 'lutuan', won: 'panalo', lost: 'pagkatalo', betrayed: 'laglagan', nominated: 'nominasyon', jealous: 'selosan', violation: 'violation', punished: 'parusa', evicted: 'eviction', mission: 'misyon',
};
/** "away natin kagabi" when talking to the person involved, "away ninyo ni Ken noong Day 3" otherwise. */
export function memoryPhrase(s: GameState, m: Memory, me: string, to: string): string {
  const base = PHRASE[m.type] ?? 'nangyari', d = dayOf(s.time) - dayOf(m.t), h = hourOf(m.t);
  const when = d === 0 ? 'kanina' : d === 1 ? (h >= 18 ? 'kagabi' : 'kahapon') : `noong Day ${dayOf(m.t)}`;
  const other = m.who.find((w) => w !== me);
  const whose = !other ? 'ko' : other === to ? 'natin' : `namin ni ${H(s, other).nickname}`;
  return `${base} ${whose} ${when}`;
}

function fill(s: GameState, line: string, me: Housemate, to: Housemate | null, c: Ctx): string {
  const low = (x: string) => x.charAt(0).toLowerCase() + x.slice(1);
  const mem = c.memory ? memoryPhrase(s, c.memory, me.id, to?.id ?? '') : 'nangyari sa atin';
  const subj = c.subject ? H(s, c.subject)?.nickname ?? '' : '';
  let out = line
    .replaceAll('{L}', to?.nickname ?? '').replaceAll('{S}', me.nickname).replaceAll('{X}', subj)
    .replaceAll('{M2}', mem).replaceAll('{M}', `yung ${mem}`).replaceAll('{W}', low(me.goal)).replaceAll('{fear}', low(me.fear)).replaceAll('{secret}', me.secret)
    .replaceAll('{N}', c.noun ?? 'laro');
  if (out.includes('{F}')) out = out.replaceAll('{F}', ULAM[(dayOf(s.time) * 5 + me.id.length) % ULAM.length]);
  if (out.includes('{A}')) out = out.replaceAll('{A}', to ? address(s, me, to) : 'guys');
  return out.replace(/^([“"‘']?)([a-zñ])/, (_, q, ch) => q + ch.toUpperCase()).replace(/((?<!\.)[.!?]\s+)([a-zñ])/g, (_, p, ch) => p + ch.toUpperCase()).replace(/\b(sa|ng) yung\b/g, '$1');
}

/** Adds an interjection or tag now and then, never on serious beats or lines that already carry slang. */
function flavour(s: GameState, line: string, me: Housemate, beat: string, quiet = false): string {
  if (quiet || SERIOUS.has(beat.split('.')[0]) || SLANG.test(line) || line.length > 95) return line;
  const recentSlang = me.recent.slice(-2).some((r) => SLANG.test(r));
  if (recentSlang) return line;
  const r = rnd(s), k = 0.05 + me.traits.humor / 1200;
  if (r < k && PREFIX[me.voice].length && !/^[A-Z][a-z]*,/.test(line) && !/^[^a-zA-Z]/.test(line)) {
    const first = line.split(' ')[0].replace(/[^\p{L}]/gu, '');
    const isName = s.housemates.some((h) => h.nickname === first) || ['Ate', 'Kuya', 'Baguio', 'Diyos', 'Day', 'I'].includes(first);
    return `${pick(s, PREFIX[me.voice])} ${isName ? line : /^[A-ZÑ][a-zñ]/.test(line) ? line.charAt(0).toLowerCase() + line.slice(1) : line}`;
  }
  if (r > 1 - k && SUFFIX[me.voice].length && /[.!]$/.test(line)) return `${line} ${pick(s, SUFFIX[me.voice])}`;
  return line;
}

export function say(s: GameState, beat: string, me: Housemate, to: Housemate | null, c: Ctx = {}, bank = BANK): string {
  const text = fill(s, flavour(s, choose(s, bank, beat, me.voice), me, beat, bank === CONFESS), me, to, c);
  me.recent.push(text); if (me.recent.length > 12) me.recent.shift();
  return text;
}

/** Speaks a rumor naturally, turning "kay Aya" into "sa'yo" when Aya is the listener. */
function rumorLine(s: GameState, r: Rumor, me: Housemate, to: Housemate): string {
  let t = r.text;
  if (r.other === to.id) t = t.replace(`kay ${to.nickname}`, "sa'yo").replace(`si ${to.nickname}`, 'ikaw');
  if (r.kind === 'alliance' && r.other === me.id) t = `May alyansa si ${H(s, r.about).nickname}, at kasama ako`;
  const lead = me.voice === 'quiet_observer' ? '' : pick(s, ['', '', 'Eto: ', 'Balita ko, ', 'Ang sabi, ']);
  const hedge = r.truth && r.origin === me.id ? pick(s, ['. Nakita ko mismo.', '. Sigurado ako.', '. Halata naman.']) : pick(s, [' daw.', ' daw. Hindi pa verified ha.', ' raw, sabi nila.']);
  const body = lead ? t.charAt(0).toLowerCase() + t.slice(1) : t;
  return lead + body + hedge;
}

export function pickTopic(s: GameState, a: Housemate, b: Housemate, room: string): Ctx & { topic: string } {
  const opts: { w: number; c: Ctx & { topic: string } }[] = [];
  const add = (w: number, topic: string, c: Ctx = {}) => { if (w > 0) opts.push({ w: w * (a.cooldowns[`topic:${topic}`] > s.time ? 0.12 : 1), c: { ...c, topic } }); };
  const bd = dominant(b);
  if (bd && NEG.includes(bd.id) && bd.v > 35) add(1 + a.traits.empathy / 30, 'mood');
  const shared = recall(s, a, b.id, (m) => m.importance >= 25 && s.time - m.t > 120)[0];
  if (shared) add(Math.min(4, memoryStrength(s, shared) / 14), shared.valence >= 0 ? 'recallgood' : 'recallbad', { memory: shared });
  const ev = s.season.schedule.find((e) => e.t > s.time && e.t - s.time < 1500 && (e.type === 'challenge' || e.type === 'nomination'));
  if (ev?.type === 'nomination' || s.season.nominees.length) add(2.6, 'nomination');
  if (ev?.type === 'challenge') add(2, 'challenge', { noun: ev.label });
  if (s.house.groceries < inHouse(s).length * 2.5) add(2.4, 'budget');
  const gone = s.season.evictions.at(-1);
  if (gone && s.time - gone.t < 2880 && rel(s, a.id, gone.id).friendship > 5) add(2.2, 'missing', { subject: gone.id });
  const caught = [...s.discipline.log].reverse().find((v) => v.status === 'resolved' && s.time - (v.resolvedAt ?? v.t) < 900);
  if (caught) { if (caught.who.includes(a.id)) add(2.4, 'caught', { noun: ruleById(caught.rule).name.toLowerCase() }); else if (!caught.who.includes(b.id) && H(s, caught.who[0]).status === 'in') add(2, 'blame', { subject: caught.who[0], noun: ruleById(caught.rule).name.toLowerCase() }); }
  const h = hourOf(s.time);
  add(room === 'kitchen' || room === 'dining' || a.needs.hunger < 45 ? 2.2 : 0.5, 'food');
  add(s.house.clean < 50 || s.house.dishes > 8 ? 1.8 : 0.3, 'chores');
  add(h < 10 || h > 21 || a.needs.energy < 35 ? 1.6 : 0.25, 'sleep');
  add(rel(s, a.id, b.id).friendship > 15 ? 1.2 : 0.5, 'home');
  add(1, 'hobby', { noun: pick(s, a.hobbies) }); add(room === 'pool' || room === 'garden' || room === 'lanai' ? 1.4 : 0.5, 'place');
  let r = rnd(s) * opts.reduce((x, o) => x + o.w, 0);
  for (const o of opts) { r -= o.w; if (r <= 0) { a.cooldowns[`topic:${o.c.topic}`] = s.time + 700; b.cooldowns[`topic:${o.c.topic}`] = s.time + 400; return o.c; } }
  return opts[0].c;
}

interface Beatline { from: 'a' | 'b'; beat?: string; text?: string; anim: Anim }

/** Which "Payag ka" set fits: love life only near real kilig, friendship destroyers when votes or alliances are in the air. */
function payag(s: GameState, a: Housemate, b: Housemate): string {
  const kilig = s.season.rules.romance && (!!partnerOf(s, a.id) || !!partnerOf(s, b.id) || inHouse(s).some((o) => (o.id !== a.id && rel(s, a.id, o.id).attraction > 34) || (o.id !== b.id && rel(s, b.id, o.id).attraction > 34)));
  const tense = s.season.nominees.length > 0 || s.alliances.some((x) => x.members.includes(a.id) || x.members.includes(b.id)); const r = rnd(s); return kilig && r < 0.42 ? 'payaglove' : tense && r < 0.75 ? 'payagfriend' : 'payag';
}
/** Builds the full script up front so the words always match the outcome the simulation has decided. */
export function script(s: GameState, intent: IntentId, a: Housemate, b: Housemate, ok: boolean, c: Ctx, admits = true): SpokenLine[] {
  const L: Beatline[] = []; const A = (beat: string, anim: Anim = 'talk') => L.push({ from: 'a', beat, anim }); const B = (beat: string, anim: Anim = 'talk') => L.push({ from: 'b', beat, anim });
  const greet = () => { if (chance(s, 0.55)) A('greet'); };
  switch (intent) {
    case 'chat': {
      greet(); const t = c.topic ?? 'home'; const heavy = t === 'mood' || t === 'missing' || t === 'recallbad';
      A(`${t}.open`); B(`${t}.reply`, heavy ? 'listen' : 'talk');
      if (t === 'mood') { A('comfort.tell'); if (ok) B('comfort.ok'); }
      else if (!heavy && chance(s, 0.6)) { if (ok) A('agree'); else A('dismiss', 'shrug'); }
      if (chance(s, 0.45)) B('close');
      break;
    }
    case 'joke': greet(); if (chance(s, 0.45)) { const k = payag(s, a, b); L.push({ from: 'a', text: choose(s, BANK, `${k}.ask`, a.voice), anim: 'laugh' }); B(ok ? 'payag.yes' : 'payag.no', ok ? 'laugh' : 'shrug'); if (chance(s, 0.35)) { L.push({ from: 'b', text: choose(s, BANK, `${payag(s, b, a)}.ask`, b.voice), anim: 'laugh' }); A('payag.yes', 'laugh'); } break; } A('joke.tell'); if (ok) { B('joke.win', 'laugh'); if (chance(s, 0.3)) { A('joke.tell'); B('joke.win', 'laugh'); } } else { B('joke.flop', 'shrug'); } break;
    case 'compliment': A('compliment.tell'); B('compliment.ok', 'laugh'); break;
    case 'deep_talk': A('greet'); A('deep.tell'); B('deep.reply', 'listen'); if (chance(s, 0.6)) { B('deep.tell'); A('deep.reply', 'listen'); } break;
    case 'gossip': {
      const r = c.rumor!; A('gossip.open', 'whisper'); B('gossip.hook', 'whisper');
      L.push({ from: 'a', text: rumorLine(s, r, a, b), anim: 'whisper' });
      if (r.about === b.id) B('gossip.self', 'argue'); else if (r.other === b.id && r.kind === 'crush' && ok) L.push({ from: 'b', text: say(s, 'flirt.ok', b, a), anim: 'laugh' }); else B(ok ? 'gossip.react' : 'dismiss', ok ? 'whisper' : 'shrug');
      if (chance(s, 0.4)) A('close', 'whisper');
      break;
    }
    case 'roast': A('roast.tell', 'laugh'); B(ok ? 'roast.win' : 'roast.hurt', ok ? 'laugh' : 'argue'); if (ok && chance(s, 0.45)) { B('roast.tell', 'laugh'); A('roast.win', 'laugh'); } break;
    case 'flirt': A('flirt.tell', 'flirt'); B(ok ? 'flirt.ok' : 'flirt.no', ok ? 'flirt' : 'shrug'); if (ok && chance(s, 0.4)) A('flirt.tell', 'flirt'); break;
    case 'confess_feelings': A('greet'); A('love.tell', 'flirt'); B(ok ? 'love.yes' : 'love.no', ok ? 'hug' : 'listen'); break;
    case 'argue': A('argue.open', 'argue'); B('argue.back', 'argue'); if (ok) { A('argue.cool'); B('argue.cool'); } else { if (chance(s, 0.6)) A('argue.back', 'argue'); B('argue.peak', 'argue'); A('argue.peak', 'argue'); } break;
    case 'confront': A('confront.open', 'argue'); B(admits ? 'confront.admit' : 'confront.deny', admits ? 'talk' : 'argue'); if (ok) A('argue.cool'); else { A('argue.back', 'argue'); B('argue.peak', 'argue'); } break;
    case 'apologize': A('apologize.tell'); B(ok ? 'apologize.ok' : 'apologize.no', ok ? 'hug' : 'listen'); break;
    case 'comfort': A('comfort.tell'); B('mood.reply', 'cry'); A('comfort.tell'); if (ok) B('comfort.ok', 'hug'); break;
    case 'strategize': A('greet', 'whisper'); if (c.topic === 'pitch') { A('ally.pitch', 'whisper'); B(ok ? 'ally.yes' : 'ally.no', 'whisper'); } else { A('nomination.open', 'whisper'); B('nomination.reply', 'whisper'); if (ok) A('agree', 'whisper'); } break;
    case 'hug': A('hug.tell', 'hug'); B('hug.ok', 'hug'); break;
  }
  let at = 0.4; const out: SpokenLine[] = []; const seen = new Set<string>();
  for (const l of L) {
    const me = l.from === 'a' ? a : b, to = l.from === 'a' ? b : a;
    const text = l.text ?? say(s, l.beat!, me, to, c);
    if (!text || seen.has(text)) continue; seen.add(text);
    const dur = Math.max(2.6, Math.min(6.5, 1.5 + text.length * 0.052));
    out.push({ who: me.id, to: to.id, text, anim: l.anim, at, dur }); at += dur + 0.35;
  }
  return out;
}

/** Picks what is most on this housemate's mind and says it to the camera. */
export function confess(s: GameState, h: Housemate): { topic: string; text: string[]; yah: string } {
  const others = inHouse(s).filter((o) => o.id !== h.id);
  const opts: { w: number; topic: string; c: Ctx }[] = []; const mem = (id: string, sign: number) => recall(s, h, id, (m) => m.valence * sign > 0)[0];
  for (const o of others) {
    const r = rel(s, h.id, o.id), w = warmth(s, h.id, o.id);
    if (w > 22) { const m = mem(o.id, 1); if (m) opts.push({ w: w / 25, topic: 'like', c: { subject: o.id, memory: m } }); }
    if (w < -8 || r.resentment > 22) { const m = mem(o.id, -1); if (m) opts.push({ w: 1.4 + r.resentment / 22, topic: 'dislike', c: { subject: o.id, memory: m } }); }
    if (r.attraction > 32) opts.push({ w: r.attraction / 22, topic: 'crush', c: { subject: o.id } });
    if (r.jealousy > 25) opts.push({ w: r.jealousy / 18, topic: 'jealous', c: { subject: o.id } });
    if (r.rivalry > 28 || h.traits.ambition > 75) opts.push({ w: (r.rivalry + o.popularity / 3) / 45, topic: 'strategy', c: { subject: o.id } });
    if (s.alliances.some((x) => x.members.includes(h.id) && x.members.includes(o.id))) opts.push({ w: 1.3, topic: 'alliance', c: { subject: o.id } });
  }
  if (s.season.nominees.includes(h.id)) opts.push({ w: 7, topic: 'nominated', c: {} });
  const caught = [...s.discipline.log].reverse().find((v) => v.status === 'resolved' && s.time - (v.resolvedAt ?? v.t) < 1200);
  if (caught?.who.includes(h.id)) opts.push({ w: 5, topic: 'violator', c: { noun: ruleById(caught.rule).name.toLowerCase() } }); else if (caught && PUNISH[caught.punish!]?.group && H(s, caught.who[0]).status === 'in') opts.push({ w: 3, topic: 'blamed', c: { subject: caught.who[0] } });
  const lastC = s.season.challenges.at(-1);
  if (lastC && s.time - lastC.t < 900 && lastC.totals.some((t) => t.id === h.id)) opts.push({ w: 3, topic: lastC.winners.includes(h.id) ? 'won' : 'lost', c: {} });
  const gone = s.season.evictions.at(-1);
  if (gone && s.time - gone.t < 1440 && rel(s, h.id, gone.id).friendship > 12) opts.push({ w: 3, topic: 'evictedfriend', c: { subject: gone.id } });
  const d = dominant(h);
  if (d?.id === 'lonely' || d?.id === 'sad') opts.push({ w: 2, topic: 'lonely', c: {} });
  if (d?.id === 'irritated' || d?.id === 'overwhelmed') opts.push({ w: 2, topic: 'irritated', c: {} });
  if (d?.id === 'happy' || d?.id === 'excited') opts.push({ w: 1.2, topic: 'happy', c: {} });
  opts.push({ w: 0.7, topic: 'secret', c: {} }, { w: 0.9, topic: 'goal', c: {} });
  const lastTopic = s.confessions.filter((x) => x.who === h.id).slice(-2).map((x) => x.topic);
  const take = () => { let r = rnd(s) * opts.reduce((x, o) => x + o.w * (lastTopic.includes(o.topic) ? 0.2 : 1), 0); for (const o of opts) { r -= o.w * (lastTopic.includes(o.topic) ? 0.2 : 1); if (r <= 0) return o; } return opts[0]; };
  const first = take(); let second: typeof first | null = take(); if (second.topic === first.topic || second.c.subject === first.c.subject && second.c.subject) second = null;
  const text = [say(s, 'open', h, null, {}, CONFESS), say(s, first.topic, h, null, first.c, CONFESS)];
  if (second) text.push(say(s, second.topic, h, null, second.c, CONFESS));
  text.push(say(s, 'end', h, null, {}, CONFESS));
  return { topic: first.topic, text, yah: fill(s, choose(s, CONFESS, `yah.${first.topic}`, h.voice), h, null, first.c) };
}

/** Freeform line for sandbox dialogue testing. */
export function previewDialogue(s: GameState, intent: IntentId, a: string, b: string, ok: boolean, rumor?: Rumor): SpokenLine[] {
  const A = H(s, a), B = H(s, b); const c: Ctx = intent === 'chat' ? pickTopic(s, A, B, 'living') : intent === 'gossip' ? { rumor, subject: rumor?.about } : intent === 'strategize' ? { topic: 'pitch' } : {};
  if (intent === 'apologize') c.memory = recall(s, A, b, (m) => m.valence < 0)[0];
  return script(s, intent, A, B, ok, c);
}
export type { Conversation };
