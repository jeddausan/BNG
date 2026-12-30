import type { Conversation, GameState, Housemate, IntentId, Tone } from './types';
import { ROOM_NAME, roomAt } from '../data/houseLayout';
import { pickTopic, script, type Ctx } from '../dialogue/engine';
import { chance, clamp, newId, pick, rnd } from './rng';
import { H, addRumor, allied, bump, canRomance, coupleOf, dominant, emit, exposeTo, feel, inHouse, makeRumor, partnerOf, recall, rel, remember, warmth } from './social';
import { sameSpace } from './nav';
import { ACTION } from './actions';

export const INTENTS: Record<IntentId, { label: string; doing: string; tone: 'good' | 'bad' | 'love' }> = {
  chat: { label: 'Kuwentuhan', doing: 'nakikipagkuwentuhan', tone: 'good' }, joke: { label: 'Magpatawa', doing: 'nagpapatawa', tone: 'good' },
  compliment: { label: 'Purihin', doing: 'pumupuri', tone: 'good' }, deep_talk: { label: 'Seryosong usapan', doing: 'nasa seryosong usapan', tone: 'good' },
  gossip: { label: 'Mag-chismis', doing: 'nakikipagchismisan', tone: 'good' }, roast: { label: 'Mang-asar', doing: 'nang-aasar', tone: 'bad' },
  flirt: { label: 'Bumanat', doing: 'bumabanat', tone: 'love' }, confess_feelings: { label: 'Umamin', doing: 'umaamin', tone: 'love' },
  argue: { label: 'Makipag-away', doing: 'nakikipag-away', tone: 'bad' }, confront: { label: 'Komprontahin', doing: 'nangongompronta', tone: 'bad' },
  apologize: { label: 'Mag-sorry', doing: 'humihingi ng tawad', tone: 'good' }, comfort: { label: 'Damayan', doing: 'dumaramay', tone: 'good' },
  strategize: { label: 'Mag-alyansa', doing: 'nagpaplano', tone: 'good' }, hug: { label: 'Yakapin', doing: 'yumayakap', tone: 'good' },
};
const tr = (h: Housemate, k: keyof Housemate['traits']) => (h.traits[k] - 50) / 50;

export function interruptible(h: Housemate): boolean {
  if (h.status !== 'in' || h.convo !== null || h.asleep) return false;
  const a = h.action; if (!a) return true;
  if (a.source === 'show') return false;
  if (a.stage === 'goto') return a.source === 'ai' && a.def !== 'social' && !(a.def === 'sleep');
  return ACTION.get(a.def)?.talk ?? false;
}

/** Topic, rumor and memory context for an intent. Returns null when the intent makes no sense right now. */
function context(s: GameState, intent: IntentId, a: Housemate, b: Housemate): Ctx | null {
  if (intent === 'chat') return pickTopic(s, a, b, roomAt(a.x, a.z));
  if (intent === 'gossip') {
    const known = s.rumors.filter((r) => r.knownBy.includes(a.id) && !r.knownBy.includes(b.id) && r.about !== a.id && H(s, r.about)?.status === 'in' && (r.about !== b.id || a.traits.honesty > 60 || r.origin !== a.id));
    const r = known.length && chance(s, 0.75) ? pick(s, known) : makeRumor(s, a) ?? (known.length ? pick(s, known) : null);
    if (!r || r.about === a.id || (r.about === b.id && r.origin === a.id) || r.knownBy.includes(b.id)) return null;
    return { rumor: r, subject: r.about };
  }
  if (intent === 'strategize') return { topic: allied(s, a.id, b.id) ? 'plan' : 'pitch' };
  if (intent === 'apologize') return { memory: recall(s, a, b.id, (m) => m.valence < 0)[0] };
  if (intent === 'confront') {
    const m = recall(s, a, b.id, (x) => x.type === 'exposed' || x.type === 'betrayed')[0]; return { memory: m };
  }
  return {};
}

const TONE_FIT: Record<Tone, Partial<Record<IntentId, number>>> = {
  sakay: { joke: 0.25, roast: 0.3, flirt: 0.15, gossip: 0.2, chat: 0.12, argue: -0.15, comfort: -0.15 },
  seryoso: { deep_talk: 0.25, apologize: 0.25, comfort: 0.25, argue: 0.25, confront: 0.25, chat: 0.05, joke: -0.2, roast: -0.15 },
  barahin: { chat: -0.35, joke: -0.4, flirt: -0.5, gossip: -0.3, roast: 0.1, argue: -0.3, compliment: -0.3 },
};

/** Success probability from relationship, traits, skills and moods. */
export function odds(s: GameState, intent: IntentId, a: Housemate, b: Housemate, tone?: Tone): number {
  const r = rel(s, b.id, a.id), w = warmth(s, b.id, a.id) / 100, mood = (b.mood - 50) / 100; let p = 0.6;
  switch (intent) {
    case 'chat': p = 0.68 + w * 0.5 + tr(a, 'sociability') * 0.08; break;
    case 'joke': p = 0.5 + tr(a, 'humor') * 0.32 + w * 0.3 + tr(b, 'humor') * 0.08; break;
    case 'compliment': p = 0.8 + w * 0.3; break;
    case 'deep_talk': p = 0.55 + tr(b, 'empathy') * 0.25 + (r.trust - 30) / 120; break;
    case 'gossip': p = 0.62 + w * 0.3 + (b.voice === 'marites' ? 0.25 : 0) - (b.voice === 'peacekeeper' ? 0.2 : 0); break;
    case 'roast': p = 0.36 + tr(b, 'humor') * 0.28 + w * 0.7 + tr(a, 'humor') * 0.14 + tr(b, 'patience') * 0.1; break;
    case 'flirt': p = !canRomance(a, b) || (partnerOf(s, b.id) && partnerOf(s, b.id) !== a.id) ? 0.03 : 0.14 + r.attraction / 120 + w * 0.35 + tr(a, 'confidence') * 0.12 + compat(a, b) * 0.2; break;
    case 'confess_feelings': p = !canRomance(a, b) || coupleOf(s, b.id) ? 0.01 : (r.attraction - 32) / 34 + w * 0.2; break;
    case 'argue': p = 0.26 + tr(b, 'patience') * 0.16 + tr(a, 'patience') * 0.14 + tr(b, 'empathy') * 0.1 + w * 0.25; break;
    case 'confront': p = 0.38 + tr(b, 'honesty') * 0.22 + tr(a, 'patience') * 0.12; break;
    case 'apologize': p = 0.62 + tr(b, 'empathy') * 0.22 + tr(b, 'patience') * 0.15 - r.resentment / 170; break;
    case 'comfort': p = 0.72 + tr(a, 'empathy') * 0.2 + w * 0.3; break;
    case 'strategize': p = allied(s, a.id, b.id) ? 0.9 : 0.22 + (r.trust - 30) / 75 + w * 0.5 + tr(b, 'ambition') * 0.12 + (a.skills.negotiation - 50) / 260; break;
    case 'hug': p = 0.5 + w * 1.1; break;
  }
  return clamp(p + mood * 0.3 + (tone ? TONE_FIT[tone][intent] ?? 0 : 0), 0.02, 0.97);
}
/** Stable pair chemistry, -1..1, from how similar their values are plus a fixed quirk. */
export function compat(a: Housemate, b: Housemate): number {
  const d = (['empathy', 'humor', 'ambition', 'patience', 'honesty'] as const).reduce((x, k) => x + Math.abs(a.traits[k] - b.traits[k]), 0) / 5;
  const key = [a.id, b.id].sort().join(''); let q = 0; for (let i = 0; i < key.length; i++) q = (q * 31 + key.charCodeAt(i)) % 997;
  return Math.max(-1, Math.min(1, (26 - d) / 34 + (q / 997 - 0.5) * 0.9));
}

export function startConversation(s: GameState, a: Housemate, b: Housemate, intent: IntentId): Conversation | null {
  if (a.convo !== null || b.convo !== null || a.status !== 'in' || b.status !== 'in') return null;
  let c = context(s, intent, a, b); if (!c) { if (intent !== 'gossip') return null; intent = 'chat'; c = context(s, intent, a, b)!; }
  const ok = chance(s, odds(s, intent, a, b)); const admits = chance(s, 0.45 + tr(b, 'honesty') * 0.35);
  const lines = script(s, intent, a, b, ok, c, admits); if (!lines.length) return null;
  const last = lines[lines.length - 1];
  const convo: Conversation = { id: newId(s), intent, a: a.id, b: b.id, room: roomAt(a.x, a.z), start: s.time, end: s.time + last.at + last.dur + 0.6, lines, idx: -1, success: ok, subject: c.subject, rumor: c.rumor?.id, memory: c.memory?.id, topic: c.topic, resolved: false, heardBy: [] };
  s.convos.push(convo); a.convo = b.convo = convo.id; a.stats.convos++; b.stats.convos++;
  for (const h of [a, b]) if (h.action?.stage === 'goto') { h.path = []; h.moving = false; if (h.action.source === 'ai' && h.action.def !== 'social') h.action = null; }
  a.cooldowns[`${intent}:${b.id}`] = s.time + COOLDOWN[intent]; b.cooldowns[`${intent}:${a.id}`] = s.time + COOLDOWN[intent] * 0.7;
  a.cooldowns[`i:${intent}`] = s.time + COOLDOWN[intent] * 0.22;
  return convo;
}
const COOLDOWN: Record<IntentId, number> = { chat: 70, joke: 130, compliment: 420, deep_talk: 700, gossip: 170, roast: 260, flirt: 260, confess_feelings: 2400, argue: 420, confront: 900, apologize: 420, comfort: 260, strategize: 600, hug: 420 };

/** The player answering with a tone re-rolls the outcome before the reply is spoken. */
export function applyTone(s: GameState, c: Conversation, tone: Tone) {
  if (c.tone || c.idx > 0) return;
  c.tone = tone; const a = H(s, c.a), b = H(s, c.b);
  const ok = rnd(s) < odds(s, c.intent, a, b, tone);
  const ctx: Ctx = { subject: c.subject, topic: c.topic, rumor: s.rumors.find((r) => r.id === c.rumor), memory: a.memories.find((m) => m.id === c.memory) };
  const fresh = script(s, c.intent, a, b, ok, ctx, tone !== 'barahin'); const said = c.lines.slice(0, Math.max(0, c.idx + 1));
  const from = said.at(-1); const rest = fresh.slice(said.length); const base = Math.max(s.time - c.start + 0.3, from ? from.at + from.dur + 0.3 : 0);
  const shift = rest.length ? base - rest[0].at : 0; rest.forEach((l) => { l.at += shift; });
  c.lines = [...said, ...rest]; c.success = ok; const last = c.lines[c.lines.length - 1]; c.end = c.start + last.at + last.dur + 0.6;
  if (tone === 'barahin') { bump(s, c.a, c.b, { friendship: -2, respect: -1 }, `Binara ni ${b.nickname}`); }
}

export function tickConversations(s: GameState) {
  for (const c of s.convos) {
    const el = s.time - c.start;
    while (c.idx + 1 < c.lines.length && c.lines[c.idx + 1].at <= el) {
      c.idx++; const l = c.lines[c.idx];
      s.chatLog.push({ t: s.time, convo: c.id, who: l.who, to: l.to, text: l.text, intent: c.intent, room: c.room });
      if (s.chatLog.length > 260) s.chatLog.splice(0, 40);
    }
    if (s.time >= c.end) { resolve(s, c); release(s, c); }
  }
  if (s.convos.some((c) => c.resolved)) s.convos = s.convos.filter((c) => !c.resolved);
}
function release(s: GameState, c: Conversation) {
  for (const id of [c.a, c.b]) { const h = H(s, id); if (h.convo === c.id) h.convo = null; if (h.action?.def === 'social') h.action = null; h.nextThink = Math.max(h.nextThink, s.time + 1); }
}
/** Ends talks early when the show calls everyone. */
export function cancelConversations(s: GameState, ids?: string[]) {
  for (const c of s.convos) if (!ids || ids.includes(c.a) || ids.includes(c.b)) { if (c.idx >= 1) resolve(s, c); c.resolved = true; release(s, c); }
  s.convos = s.convos.filter((c) => !c.resolved);
}

function social(h: Housemate, v: number, fun = 0) { h.needs.social = clamp(h.needs.social + v); h.needs.fun = clamp(h.needs.fun + fun); }

/** Turns a finished conversation into relationship changes, emotions, memories and public events. */
function resolve(s: GameState, c: Conversation) {
  if (c.resolved) return; c.resolved = true;
  const a = H(s, c.a), b = H(s, c.b), ok = c.success, chem = compat(a, b), A = a.nickname, B = b.nickname, where = ROOM_NAME[c.room], room = c.room;
  social(a, 15, 3); social(b, 13, 3);
  const both = (d: Parameters<typeof bump>[3], why: string) => { bump(s, a.id, b.id, d, why); bump(s, b.id, a.id, d, why); };
  const mem = (type: Parameters<typeof remember>[2], v: number, imp: number, text: string) => { remember(s, a, type, [b.id], v, imp, text); remember(s, b, type, [a.id], v, imp, text); };
  switch (c.intent) {
    case 'chat':
      if (ok) { both({ friendship: 2.4 + chem * 1.4, trust: 0.9 }, 'Nagkuwentuhan'); if (c.topic === 'mood') { comforted(s, a, b); } else if (chance(s, 0.25)) mem('chat', 2, 14, `Kuwentuhan sa ${where}`); if (chance(s, 0.12)) emit(s, 'chat', [a.id, b.id], `Nagkuwentuhan sina ${A} at ${B} sa ${where}.`, 8, 1, { room }); }
      else { both({ friendship: -1.4 + chem, respect: -0.5 }, 'Hindi nagkaintindihan'); if (c.topic === 'recallbad') { feel(a, 'irritated', 12); feel(b, 'irritated', 12); both({ resentment: 3 }, 'Nabuksan ang lumang away'); } }
      if (c.topic === 'recallbad' && ok) both({ resentment: -5 }, 'Napag-usapan ang dating away');
      break;
    case 'joke':
      if (ok) { both({ friendship: 3.2 + chem }, 'Tawanan'); feel(a, 'happy', 16); feel(b, 'happy', 20); feel(a, 'proud', 8); feel(b, 'sad', -14); social(a, 2, 8); social(b, 2, 12); if (chance(s, 0.5)) mem('joked', 4, 22, `Tawanan sa ${where}`); if (chance(s, 0.55)) emit(s, 'joke', [a.id, b.id], `Napahagalpak ni ${A} si ${B} sa ${where}.`, 18, 2, { room }); }
      else { bump(s, b.id, a.id, { friendship: -0.8 }, 'Sablay na joke'); feel(a, 'embarrassed', 18); }
      break;
    case 'compliment':
      if (ok) { bump(s, b.id, a.id, { friendship: 3.6, respect: 2.4, attraction: canRomance(a, b) ? 1.2 : 0 }, 'Pinuri siya'); bump(s, a.id, b.id, { friendship: 1.6, respect: 1 }, 'Pumuri'); feel(b, 'happy', 18); feel(b, 'proud', 14); remember(s, b, 'complimented', [a.id], 4, 24, `Pinuri ako ni ${A}`); } else feel(b, 'embarrassed', 8);
      break;
    case 'deep_talk':
      if (ok) {
        both({ friendship: 5.5, trust: 6.5, loyalty: 4, attraction: canRomance(a, b) && chem > 0.2 ? 3 : 0, resentment: -4 }, 'Seryosong usapan'); mem('deeptalk', 6, 48, `Seryosong usapan sa ${where}`); feel(a, 'lonely', -30); feel(a, 'sad', -20); feel(b, 'happy', 8);
        if (rel(s, a.id, b.id).trust > 48 && chance(s, 0.45)) { const r = addRumor(s, 'secret', a.id, a.id, `Ang sikreto ni ${A}: “${a.secret}”`, true); r.origin = b.id; if (!r.knownBy.includes(b.id)) r.knownBy.push(b.id); }
      } else { bump(s, a.id, b.id, { trust: -3 }, 'Hindi siya pinakinggan'); feel(a, 'lonely', 12); }
      break;
    case 'gossip': {
      const r = s.rumors.find((x) => x.id === c.rumor); if (!r) break; if (!r.knownBy.includes(b.id)) r.knownBy.push(b.id);
      const X = H(s, r.about);
      if (r.about === b.id) { exposeTo(s, r, b, r.origin === a.id ? a.id : r.origin, a.id); if (r.origin !== a.id) bump(s, b.id, a.id, { trust: 6, loyalty: 4 }, 'Sinabihan siya ng totoo'); break; }
      if (ok) both({ friendship: 2.6, trust: 1 }, 'Chismisan'); else bump(s, b.id, a.id, { trust: -2.5, respect: -2 }, 'Hindi naniwala sa chismis');
      if (r.kind === 'badmouth' || r.kind === 'vote') { if (r.other === b.id) { bump(s, b.id, r.about, { resentment: 9, trust: -8, friendship: -4 }, `Narinig na sinisiraan siya ni ${X.nickname}`); feel(b, 'irritated', 24); remember(s, b, 'exposed', [r.about], -5, 48, `${r.text}, ayon kay ${A}`); } else bump(s, b.id, r.about, { respect: -2, trust: -2 }, 'Chismis'); }
      else if (r.kind === 'crush') { if (r.other === b.id && canRomance(X, b)) { bump(s, b.id, r.about, { attraction: 7 }, `Nalamang may gusto si ${X.nickname}`); feel(b, 'excited', 20); } else if (r.other && rel(s, b.id, r.other).attraction > 30) { bump(s, b.id, r.about, { jealousy: 14, rivalry: 8 }, 'Nagselos sa chismis'); feel(b, 'jealous', 32); } }
      else if (r.kind === 'alliance') bump(s, b.id, r.about, { trust: -5, rivalry: 5 }, 'Nalaman ang alyansa');
      else if (r.kind === 'secret') bump(s, b.id, r.about, { respect: -1.5 }, 'Nalaman ang sikreto');
      mem('gossiped', 1, 16, `Chismisan tungkol kay ${X.nickname}`);
      emit(s, 'gossip', [a.id, b.id, r.about], `Ichinismis ni ${A} kay ${B}: “${r.text}”${r.truth ? '' : ' (hindi totoo)'}`, r.kind === 'secret' ? 48 : 30, -1, { room });
      break;
    }
    case 'roast':
      if (ok) { both({ friendship: 3, respect: 1 }, 'Asaran'); feel(b, 'happy', 12); social(a, 0, 8); social(b, 0, 7); if (chance(s, 0.4)) mem('roasted', 3, 20, `Asaran sa ${where}`); if (chance(s, 0.4)) emit(s, 'roast', [a.id, b.id], `Naasar ni ${A} si ${B}, at pareho silang tumawa.`, 22, 1, { room }); }
      else { bump(s, b.id, a.id, { friendship: -5, resentment: 8, respect: -3, trust: -2 }, 'Sumobra ang asar'); feel(b, 'irritated', 26); feel(b, 'embarrassed', 18); remember(s, b, 'roasted', [a.id], -5, 40, `Sumobra ang asar ni ${A}`); emit(s, 'roast', [a.id, b.id], `Napikon si ${B} sa asar ni ${A}.`, 40, -2, { room }); }
      break;
    case 'flirt':
      if (ok) {
        both({ attraction: 6.5 + chem * 3, friendship: 1.8 }, 'Landian'); feel(a, 'excited', 20); feel(b, 'excited', 22); social(a, 4, 6); social(b, 4, 6); mem('flirted', 5, 32, `Landian sa ${where}`);
        emit(s, 'flirt', [a.id, b.id], `Kinilig si ${B} kay ${A} sa ${where}.`, 38, 2, { room }); jealousOf(s, a, b);
      } else { bump(s, a.id, b.id, { attraction: -4 }, 'Binasted ang banat'); bump(s, b.id, a.id, { friendship: -1.2, attraction: -2 }, 'Hindi type'); feel(a, 'embarrassed', 24); if (chance(s, 0.4)) emit(s, 'flirt', [a.id, b.id], `Hindi umubra kay ${B} ang banat ni ${A}.`, 24, -1, { room }); jealousOf(s, a, b); }
      break;
    case 'confess_feelings':
      if (ok) {
        const name = (A.slice(0, Math.ceil(A.length / 2)) + B.slice(Math.floor(B.length / 2)).toLowerCase()); s.couples.push({ a: a.id, b: b.id, name, since: s.time });
        both({ attraction: 14, trust: 10, loyalty: 14, friendship: 8 }, 'Naging mag-jowa'); feel(a, 'happy', 60); feel(b, 'happy', 60); mem('couple', 10, 95, `Umamin sa ${where}`); emit(s, 'couple', [a.id, b.id], `Opisyal na! Nag-aminan sina ${A} at ${B} sa ${where}. #${name}`, 85, 5, { room, big: true });
      } else { bump(s, a.id, b.id, { attraction: -12, friendship: -3 }, 'Na-basted'); bump(s, b.id, a.id, { friendship: 1 }, 'Naging tapat'); feel(a, 'sad', 46); feel(a, 'embarrassed', 30); feel(b, 'anxious', 14); remember(s, a, 'rejected', [b.id], -7, 78, `Hindi ako sinagot ni ${B}`); emit(s, 'rejected', [a.id, b.id], `Umamin si ${A} kay ${B}, pero hanggang kaibigan lang daw.`, 66, -3, { room, big: true }); }
      break;
    case 'argue': fight(s, a, b, ok, c); break;
    case 'confront': {
      const m = a.memories.find((x) => x.id === c.memory); if (m) m.importance *= 0.55;
      if (ok) { bump(s, a.id, b.id, { resentment: -10, trust: 3, respect: 3 }, 'Naging tapat sa komprontasyon'); bump(s, b.id, a.id, { respect: 4 }, 'Kinausap nang harapan'); feel(b, 'embarrassed', 24); mem('argued', -1, 38, `Komprontasyon sa ${where}`); emit(s, 'argue', [a.id, b.id], `Kinompronta ni ${A} si ${B}, at nauwi sa maayos na usapan.`, 50, 1, { room }); } else fight(s, a, b, false, c);
      break;
    }
    case 'apologize':
      if (ok) { bump(s, b.id, a.id, { resentment: -22, trust: 5, friendship: 6, rivalry: -4 }, 'Tinanggap ang sorry'); bump(s, a.id, b.id, { resentment: -16, friendship: 5 }, 'Nag-sorry'); feel(a, 'happy', 14); feel(b, 'irritated', -40); feel(a, 'anxious', -20); mem('apologized', 6, 50, `Nagkabati sa ${where}`); emit(s, 'apologize', [a.id, b.id], `Nagkabati na sina ${A} at ${B}.`, 42, 4, { room }); }
      else { bump(s, b.id, a.id, { resentment: -4, respect: 1 }, 'Hindi pa handang magpatawad'); feel(a, 'sad', 16); emit(s, 'apologize', [a.id, b.id], `Nag-sorry si ${A}, pero hindi pa handa si ${B}.`, 34, -1, { room }); }
      break;
    case 'comfort': if (ok) comforted(s, a, b); else bump(s, b.id, a.id, { friendship: 0.8 }, 'Sinubukang dumamay'); break;
    case 'strategize':
      if (ok && c.topic === 'pitch') {
        const mine = s.alliances.find((x) => x.members.includes(a.id)), theirs = s.alliances.find((x) => x.members.includes(b.id));
        if (mine && !theirs && mine.members.length < 4) mine.members.push(b.id); else if (!mine && theirs && theirs.members.length < 4) theirs.members.push(a.id); else if (!mine && !theirs) s.alliances.push({ id: newId(s), name: pick(s, ['Team Walang Tulog', 'Samahang Kanin', 'Lihim ng Lababo', 'Tres Marites', 'Kapit-Bisig', 'Bantay Ref', 'Team Awit']), members: [a.id, b.id], since: s.time });
        both({ trust: 6, loyalty: 12, friendship: 3 }, 'Nagkampihan'); mem('allied', 5, 60, `Alyansa sa ${where}`); emit(s, 'alliance', [a.id, b.id], `Palihim na nagkampihan sina ${A} at ${B}.`, 52, 1, { room, big: true });
      } else if (ok) both({ loyalty: 4, trust: 2 }, 'Nagplano'); else { bump(s, a.id, b.id, { trust: -3 }, 'Tumanggi sa alyansa'); bump(s, b.id, a.id, { rivalry: 3, trust: -1 }, 'Nahalata ang laro'); if (chance(s, 0.4)) addRumor(s, 'alliance', a.id, b.id, `Naghahanap ng kakampi si ${A}`, true, b.id); }
      break;
    case 'hug': if (ok) { both({ friendship: 3.5, trust: 2 }, 'Yakap'); feel(a, 'happy', 14); feel(b, 'happy', 16); feel(b, 'sad', -22); feel(b, 'lonely', -30); mem('hugged', 4, 24, `Yakapan sa ${where}`); if (chance(s, 0.5)) emit(s, 'hug', [a.id, b.id], `Nagyakapan sina ${A} at ${B}.`, 20, 3, { room }); } else feel(a, 'embarrassed', 16); break;
  }
  // Best-friend milestone, once per pair.
  if (ok && rel(s, a.id, b.id).friendship > 66 && rel(s, b.id, a.id).friendship > 66 && !a.cooldowns[`bff:${b.id}`]) { a.cooldowns[`bff:${b.id}`] = b.cooldowns[`bff:${a.id}`] = 1e9; emit(s, 'bestfriends', [a.id, b.id], `Certified best friends na sina ${A} at ${B}.`, 40, 4, { big: true }); }
  overheard(s, c, a, b);
}

function comforted(s: GameState, a: Housemate, b: Housemate) {
  bump(s, b.id, a.id, { friendship: 5, trust: 5, loyalty: 4 }, 'Dinamayan siya'); bump(s, a.id, b.id, { friendship: 3, trust: 1.5 }, 'Dumamay');
  for (const e of ['sad', 'lonely', 'anxious', 'embarrassed', 'overwhelmed', 'irritated'] as const) feel(b, e, -26); feel(b, 'happy', 10); feel(a, 'proud', 8);
  remember(s, b, 'comforted', [a.id], 7, 52, `Dinamayan ako ni ${a.nickname}`); remember(s, a, 'comforted', [b.id], 4, 26, `Dinamayan ko si ${b.nickname}`);
  emit(s, 'comfort', [a.id, b.id], `Dinamayan ni ${a.nickname} si ${b.nickname}.`, 30, 4, { room: roomAt(a.x, a.z) });
}

function fight(s: GameState, a: Housemate, b: Housemate, cooled: boolean, c: Conversation) {
  const A = a.nickname, B = b.nickname, where = ROOM_NAME[c.room];
  a.stats.fights++; b.stats.fights++;
  if (cooled) { for (const [x, y] of [[a, b], [b, a]] as const) bump(s, x.id, y.id, { resentment: -5, respect: 2, friendship: -1 }, 'Nag-away pero naayos'); feel(a, 'irritated', -14); remember(s, a, 'argued', [b.id], -1, 30, `Tampuhan sa ${where}, naayos din`); remember(s, b, 'argued', [a.id], -1, 30, `Tampuhan sa ${where}, naayos din`); emit(s, 'argue', [a.id, b.id], `Nagkasagutan sina ${A} at ${B} sa ${where}, pero naayos din.`, 44, 0, { room: c.room }); return; }
  for (const [x, y] of [[a, b], [b, a]] as const) { bump(s, x.id, y.id, { friendship: -7, trust: -5, resentment: 11, respect: -4, rivalry: 5, attraction: -4 }, `Malaking away sa ${where}`); feel(x, 'irritated', 34); feel(x, 'sad', x.traits.empathy > 60 ? 22 : 8); remember(s, x, 'argued', [y.id], -7, 66, `Malaking away namin ni ${y.nickname} sa ${where}`); }
  emit(s, 'argue', [a.id, b.id], `Malaking away! Nagsigawan sina ${A} at ${B} sa ${where}.`, 74, -4, { room: c.room, big: true });
  const cp = coupleOf(s, a.id);
  if (cp && partnerOf(s, a.id) === b.id && rel(s, a.id, b.id).resentment > 42) { s.couples = s.couples.filter((x) => x !== cp); for (const [x, y] of [[a, b], [b, a]] as const) { remember(s, x, 'breakup', [y.id], -9, 92, `Naghiwalay kami ni ${y.nickname}`); feel(x, 'sad', 55); bump(s, x.id, y.id, { attraction: -16, loyalty: -18 }, 'Naghiwalay'); } emit(s, 'breakup', [a.id, b.id], `Tapos na ang #${cp.name}. Naghiwalay sina ${A} at ${B}.`, 88, -5, { big: true }); }
  // Someone loyal may step in.
  const ally = inHouse(s).find((h) => h.id !== a.id && h.id !== b.id && sameSpace(h.x, h.z, a.x, a.z) && Math.hypot(h.x - a.x, h.z - a.z) < 8 && !h.asleep && (warmth(s, h.id, b.id) > 38 || partnerOf(s, h.id) === b.id) && warmth(s, h.id, a.id) < warmth(s, h.id, b.id));
  if (ally) { bump(s, b.id, ally.id, { friendship: 6, trust: 6, loyalty: 6, attraction: canRomance(b, ally) ? 4 : 0 }, 'Ipinagtanggol siya'); bump(s, a.id, ally.id, { resentment: 5 }, 'Kumampi sa kaaway'); emit(s, 'defend', [ally.id, b.id, a.id], `Ipinagtanggol ni ${ally.nickname} si ${B} laban kay ${A}.`, 56, 3, { room: c.room }); }
}

function jealousOf(s: GameState, a: Housemate, b: Housemate) {
  for (const h of inHouse(s)) {
    if (h.id === a.id || h.id === b.id || h.asleep || Math.hypot(h.x - a.x, h.z - a.z) > 9 || !sameSpace(h.x, h.z, a.x, a.z)) continue;
    for (const [love, other] of [[a, b], [b, a]] as const) {
      const at = rel(s, h.id, love.id).attraction, mine = partnerOf(s, h.id) === love.id; if (at < 38 && !mine) continue;
      bump(s, h.id, other.id, { jealousy: mine ? 18 : 11, rivalry: 7, friendship: -3 }, `Nagselos kay ${other.nickname}`); if (mine) bump(s, h.id, love.id, { trust: -9, resentment: 10 }, 'Lumandi sa iba');
      feel(h, 'jealous', mine ? 48 : 30); remember(s, h, 'jealous', [other.id], -5, mine ? 66 : 42, `Nakita kong magkalandian sina ${a.nickname} at ${b.nickname}`, love.id);
      emit(s, 'jealous', [h.id, other.id, love.id], `Nakita ni ${h.nickname} sina ${a.nickname} at ${b.nickname}. Halatang nagselos.`, mine ? 68 : 46, -2, { big: mine });
    }
  }
}

/** Nearby housemates can overhear; private talk becomes a rumor. */
function overheard(s: GameState, c: Conversation, a: Housemate, b: Housemate) {
  if (!['gossip', 'flirt', 'strategize', 'deep_talk', 'confess_feelings'].includes(c.intent)) return;
  for (const h of inHouse(s)) {
    if (h.id === a.id || h.id === b.id || h.asleep || Math.hypot(h.x - a.x, h.z - a.z) > 4.5 || !sameSpace(h.x, h.z, a.x, a.z) || !chance(s, 0.3 + (h.voice === 'marites' ? 0.35 : 0) + (h.voice === 'quiet_observer' ? 0.2 : 0))) continue;
    c.heardBy.push(h.id);
    if (c.intent === 'gossip') { const r = s.rumors.find((x) => x.id === c.rumor); if (r && !r.knownBy.includes(h.id)) { if (r.about === h.id) exposeTo(s, r, h, a.id); else r.knownBy.push(h.id); } }
    else if (c.intent === 'strategize') addRumor(s, 'alliance', a.id, h.id, `Nagpaplano sina ${a.nickname} at ${b.nickname}`, true, b.id);
    else if (c.intent === 'flirt' && c.success) addRumor(s, 'crush', a.id, h.id, `May gusto si ${a.nickname} kay ${b.nickname}`, true, b.id);
  }
}
export { dominant };
