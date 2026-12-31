import { lazy, Suspense, useEffect, useRef, useState, type ReactNode } from 'react';
import { BarChart3, BookOpen, Bot, Clapperboard, FastForward, Flame, FlaskConical, Gamepad2, Hand, Heart, HeartHandshake, LogOut, MessageCircle, MessagesSquare, Mic, MicOff, Laugh, Megaphone, Pause, Play, Plus, Save, Settings as Gear, Shield, Shirt, SkipForward, Sparkles, Swords, ThumbsUp, User, Users, Vote, Wand2, X, type LucideIcon } from 'lucide-react';
import { useGame, useStore, clock as pace, type Panel } from '../store/game';
import type { IntentId, Tone } from '../sim/types';
import { NEEDS } from '../sim/types';
import { INTENTS } from '../sim/conversation';
import { H, inHouse, penaltyOf, PRIVILEGES, relLabel } from '../sim/social';
import { actionsFor, playerGoto, pressBuzzer, playerTalk, playerTone, playerUse, startTask, wearLapel } from '../sim/commands';
import { OBJ } from '../data/houseLayout';
import type { PickHit } from '../render/world';
import { view } from './view';
import { Btn, clock, day, Face, Icon, Modal, NEED, needColor, nick } from './bits';
import { NEED_ICON, Profile } from './panels/Profile';
import { taskReady } from '../sim/rally';
import { doing } from '../sim/status';
import { Confessions, Log, Relations, Social } from './panels/Social';
import { Producer, Show, Stats } from './panels/Show';
import { Sandbox } from './panels/Sandbox';
import { Rulebook } from './panels/Rules';
import { Saves, SettingsForm } from './panels/System';
import { Ballot, LiveStage, Winner } from './Stage';
import { Minigame, Practice, TaskGame } from './Minigame';
import { CamBar, CctvHud, Radar, WalkHud } from './Views';

import { PhoneHud, useCompact } from './Phone';

const View3D = lazy(() => import('./View3D'));
const IC: Record<IntentId, LucideIcon> = { chat: MessageCircle, joke: Laugh, compliment: ThumbsUp, deep_talk: MessagesSquare, gossip: Megaphone, roast: Flame, flirt: Heart, confess_feelings: Sparkles, argue: Swords, confront: Hand, apologize: HeartHandshake, comfort: Shield, strategize: Users, hug: HeartHandshake };
const TITLES: Record<Exclude<Panel, null>, string> = { profile: 'Profile', relations: 'Relasyon', log: 'Usapan', confessions: 'Confession Room', show: 'Ang Show', social: 'TrendPH', producer: 'Producer', sandbox: 'Sandbox', stats: 'Season stats', save: 'I-save o i-load', settings: 'Settings', rulebook: 'House Rulebook' };
const BODY: Record<Exclude<Panel, null>, () => ReactNode> = { profile: Profile, relations: Relations, log: Log, confessions: Confessions, show: Show, social: Social, producer: Producer, sandbox: Sandbox, stats: Stats, save: () => <Saves canSave />, settings: SettingsForm, rulebook: Rulebook };

function TopBar({ onQuit }: { onQuit: () => void }) {
  const g = useGame(), { speed, paused, skip, set, panel, act } = useStore(), next = g.season.schedule.find((e) => !(g.mode === 'housemate' && e.type === 'mission')), live = g.season.live, over = g.season.phase === 'finished';
  const sp = (n: number) => <button type="button" aria-label={`Bilis ${n}x`} aria-pressed={!paused && !skip && speed === n} onClick={() => set({ speed: n, paused: false, skip: false })}>{n}x</button>;
  return <header className="topbar"><div className="speed" role="group" aria-label="Bilis ng oras"><button type="button" aria-label={paused ? 'Ituloy' : 'I-pause'} aria-pressed={paused} onClick={() => set({ paused: !paused, skip: false })}>{paused ? <Play size={15} /> : <Pause size={15} />}</button>{sp(1)}{sp(3)}{sp(8)}<button type="button" aria-label="Laktawan hanggang sa susunod na live event" title="Laktawan hanggang sa susunod na live event" aria-pressed={skip} disabled={!!live || over} onClick={() => set({ skip: !skip, paused: false })}><SkipForward size={15} /></button></div>
    <div className="time"><b>Day {day(g.time)}</b><span>{clock(g.time)}</span>{pace.asleep && !paused && <FastForward size={13} aria-label="Binibilisan ang gabi" />}</div>
    <button type="button" className="next" onClick={() => set({ panel: panel === 'show' ? null : 'show' })}><Clapperboard size={14} /><span>{over ? 'Tapos na ang season' : live ? 'Live ngayon' : next ? `${next.label}, Day ${day(next.t)} ${clock(next.t)}` : `Week ${g.season.week}`}</span></button><span className="spacer" />
    {g.season.voting?.open && <button type="button" className="votechip" onClick={() => set({ panel: 'social' })}><Vote size={14} /> Bukas ang botohan</button>}
    <Icon icon={Save} label="I-save o i-load" on={panel === 'save'} onClick={() => set({ panel: panel === 'save' ? null : 'save' })} /><Icon icon={Gear} label="Settings" on={panel === 'settings'} onClick={() => set({ panel: panel === 'settings' ? null : 'settings' })} /><Icon icon={LogOut} label="Bumalik sa menu" onClick={onQuit} />{g.playerId && <Icon icon={Bot} className="fw" label={g.freeWill ? 'Free will: naka-on. Kikilos siya mag-isa.' : 'Free will: naka-off. Ikaw lang ang magpapakilos.'} on={g.freeWill} onClick={() => act((s) => { s.freeWill = !s.freeWill; return { ok: true, msg: s.freeWill ? 'Kikilos siya mag-isa kapag wala kang utos.' : 'Maghihintay siya ng utos mo.' }; })} />}</header>;
}
function Rail() {
  const g = useGame(), { selected, set, panel, follow, cam } = useStore(), list = [...inHouse(g), ...g.housemates.filter((h) => h.status !== 'in')];
  return <nav className="rail" aria-label="Mga housemate">{list.map((h) => { const out = h.status === 'evicted', tag = h.status === 'winner' ? 'crown' : g.season.nominees.includes(h.id) ? 'nom' : g.season.immune.includes(h.id) ? 'imm' : ''; return <button type="button" key={h.id} className={`${out ? 'out' : ''} ${h.id === g.playerId ? 'me' : ''}`} aria-pressed={selected === h.id} title={`${h.nickname}: ${doing(g, h)}`} aria-label={`${h.nickname}. ${doing(g, h)}`} onClick={() => { set({ selected: h.id, panel: selected === h.id && panel === 'profile' ? null : 'profile', wheel: null }); if (!out && !follow && cam === 'doll') view.world?.focus(h.x, h.z); }}><Face h={h} size={42} mood={out ? undefined : h.mood} live={!out} /><span>{h.nickname}</span>{tag && <i className={tag} aria-label={{ crown: 'Big Winner', nom: 'Nominado', imm: 'Immune' }[tag]} />}{!h.mic && !out && g.season.rules.strictness !== 'off' && <MicOff size={12} className="nomic" aria-label="Walang lapel" />}</button>; })}</nav>;
}
function Dock() {
  const g = useGame(), { panel, set } = useStore(), pend = g.mode !== 'housemate' ? g.discipline.log.filter((v) => v.status === 'pending' && v.severity >= 3).length : 0, conf = g.mode !== 'housemate' ? g.confessions.filter((c) => !c.seen).length : 0;
  const items: [Panel, string, LucideIcon, number?][] = [['profile', 'Profile', User], ['relations', 'Relasyon', Heart], ['log', 'Usapan', MessagesSquare], ['confessions', 'Confess', Mic, conf], ['show', 'Show', Clapperboard], ['social', 'TrendPH', Flame], ['rulebook', 'Rulebook', BookOpen], ['stats', 'Stats', BarChart3]]; if (g.mode === 'producer') items.push(['producer', 'Producer', Wand2, pend]); if (g.mode === 'sandbox') items.push(['sandbox', 'Sandbox', FlaskConical, pend]);
  return <nav className="dock" aria-label="Mga panel">{items.map(([k, l, I, n]) => <button type="button" key={k} aria-pressed={panel === k} onClick={() => set({ panel: panel === k ? null : k })}><span className={`disc d-${k}`}><I size={19} />{!!n && <em>{n > 9 ? '9+' : n}</em>}</span>{l}</button>)}</nav>;
}

const TONES: [Tone, string][] = [['sakay', 'Sakyan'], ['seryoso', 'Seryosohin'], ['barahin', 'Barahin']];
/** Current conversation of the selected or controlled housemate, with reply tones for the player. */
function Dialogue() {
  const g = useGame(), sel = useStore((s) => s.selected), act = useStore((s) => s.act), c = g.convos.find((x) => x.a === g.playerId || x.b === g.playerId) ?? g.convos.find((x) => x.a === sel || x.b === sel); if (!c || g.season.live) return null; const said = c.lines.slice(0, c.idx + 1).slice(-3), mine = c.a === g.playerId || c.b === g.playerId;
  return <section className="dialogue" aria-label="Usapan">{!said.length && <p className="dim">{nick(g, c.a)} at {nick(g, c.b)}: {INTENTS[c.intent].label}</p>}{said.map((l, i) => <div key={`${c.id}-${l.at}-${i}`} className={l.who === c.a ? 'l' : 'l r'}><Face h={H(g, l.who)} size={34} live /><p><b>{nick(g, l.who)}</b>{l.text}</p></div>)}{mine && !c.tone && c.idx <= 0 && <div className="tones" role="group" aria-label="Paano ka sasagot?">{TONES.map(([t, l]) => <button type="button" key={t} className={t} onClick={() => act((s) => playerTone(s, t))}>{l}</button>)}</div>}</section>;
}
function SelfHud() {
  const g = useGame(), act = useStore((s) => s.act), p = g.housemates.find((h) => h.id === g.playerId); if (!p || p.status !== 'in') return null; const pen = penaltyOf(g, p.id);
  return <section className="self" aria-label="Ikaw"><Face h={p} size={46} mood={p.mood} live /><div><b>{p.nickname}</b><small>{doing(g, p)}</small><div className="pips">{NEEDS.map((n) => { const I = NEED_ICON[n]; return <span key={n} title={`${NEED[n]} ${Math.round(p.needs[n])}`} role="meter" aria-label={NEED[n]} aria-valuenow={Math.round(p.needs[n])}><I size={11} /><i><u style={{ width: `${p.needs[n]}%`, background: needColor(p.needs[n]) }} /></i></span>; })}</div>{!p.mic && <Btn kind="pink" icon={Shirt} onClick={() => act(wearLapel)}>Isuot ang lapel</Btn>}{taskReady(g) && <Btn kind="gold" icon={Gamepad2} onClick={() => act(startTask)}>Laruin ang weekly task</Btn>}{pen && <small className="nope">Parusa: {pen.kind === 'privilege' ? 'walang libangan' : `${pen.kind === 'repair' ? 'kumpunihin ang nasira' : 'gawaing-bahay'} ${pen.progress}/${pen.goal}`}</small>}</div></section>;
}
const QUICK: IntentId[] = ['chat', 'joke', 'compliment', 'gossip'];
/** The four round action buttons from the concept board, plus the full list. */
function Quick() {
  const g = useGame(), { selected, act, set, wheel } = useStore(), me = g.playerId ? g.housemates.find((h) => h.id === g.playerId) : null; if (!me || me.status !== 'in' || !selected || selected === me.id || me.convo !== null || g.season.live || H(g, selected).status !== 'in') return null;
  return <div className="quick" role="group" aria-label={`Kausapin si ${nick(g, selected)}`}><b>Kay {nick(g, selected)}:</b>{QUICK.map((k) => { const I = IC[k]; return <button type="button" key={k} className={INTENTS[k].tone} onClick={() => act((s) => playerTalk(s, selected, k))}><I size={18} />{INTENTS[k].label}</button>; })}<button type="button" onClick={(e) => { const b = e.currentTarget.getBoundingClientRect(); set({ wheel: wheel ? null : { x: b.left, y: b.top - 10, target: selected } }); }}><Plus size={18} />Iba pa</button></div>;
}
function Wheel() {
  const g = useGame(), { wheel: w, set, act } = useStore(), ref = useRef<HTMLDivElement>(null), [pos, setPos] = useState({ left: -999, top: 0 });
  useEffect(() => { const e = ref.current; if (!w || !e) return; const b = e.getBoundingClientRect(); setPos({ left: Math.max(8, Math.min(innerWidth - b.width - 8, w.x - b.width / 2)), top: Math.max(56, Math.min(innerHeight - b.height - 84, w.y - b.height - 12)) }); e.querySelector('button')?.focus({ preventScroll: true }); }, [w]);
  if (!w) return null; const close = () => set({ wheel: null }), p = g.playerId!; const o = w.obj ? OBJ.get(w.obj) : null;
  return <div className="wheel" ref={ref} style={pos} role="dialog" aria-label="Mga puwedeng gawin" onKeyDown={(e) => { if (e.key === 'Escape') { e.stopPropagation(); close(); } }}><header><b>{w.target ? nick(g, w.target) : o?.name}</b>{w.target && <small>{relLabel(g, p, w.target)}</small>}<Icon icon={X} label="Isara" onClick={close} /></header>
    {w.target ? <div className="acts">{(Object.keys(INTENTS) as IntentId[]).filter((k) => g.season.rules.romance || !['flirt', 'confess_feelings'].includes(k)).map((k) => { const I = IC[k]; return <button type="button" key={k} className={INTENTS[k].tone} onClick={() => { act((s) => playerTalk(s, w.target!, k)); close(); }}><I size={15} />{INTENTS[k].label}</button>; })}</div>
      : <div className="acts">{actionsFor(w.obj!).filter((a) => a.id !== 'repair' || penaltyOf(g, p, 'repair')).map((a) => <button type="button" key={a.id} disabled={PRIVILEGES.includes(a.id) && !!penaltyOf(g, p, 'privilege')} onClick={() => { act((s) => playerUse(s, a.id, w.obj!)); close(); }}>{a.label}</button>)}</div>}</div>;
}
/** Rolling line of what just happened, so the story reads even with panels closed. */
function Ticker() { const g = useGame(), e = [...g.events].reverse().find((x) => !['chat', 'confession', 'nap', 'joke'].includes(x.type) && g.time - x.t < 90), set = useStore((s) => s.set); return e && !g.season.live ? <button type="button" key={e.id} className={`ticker ${e.valence < 0 ? 'neg' : ''}`} onClick={() => set({ panel: 'log', ...(e.who[0] ? { selected: e.who[0] } : {}) })}><b>{clock(e.t)}</b> {e.text}</button> : null; }
export function Toasts() { const t = useStore((s) => s.toasts); return <div className="toasts" role="status">{t.map((x) => <p key={x.id} className={x.kind}>{x.text}</p>)}</div>; }

export function Live() {
  const g = useGame(), { panel, set, act, quit, cam, feed, practice } = useStore(), [ask, setAsk] = useState(false), [won, setWon] = useState(true), phone = useCompact(), B = panel ? BODY[panel] : null, me = g.playerId ? g.housemates.find((h) => h.id === g.playerId) : null;
  useEffect(() => { const k = (e: KeyboardEvent) => { if ((e.target as HTMLElement).closest('input,textarea,select,[role=dialog]')) return; if (e.key === 'Escape') set({ panel: null, wheel: null }); if (e.key === ' ' && !(e.target as HTMLElement).closest('button')) { e.preventDefault(); set({ paused: !useStore.getState().paused, skip: false }); } const n = { 1: 1, 2: 3, 3: 8 }[e.key]; if (n) set({ speed: n, paused: false, skip: false }); }; addEventListener('keydown', k); return () => removeEventListener('keydown', k); }, [set]);
  const pick = (h: PickHit, x: number, y: number) => {
    const s = useStore.getState(), playing = me?.status === 'in'; document.exitPointerLock?.(); if (s.wheel) { set({ wheel: null }); return; }
    if (h.kind === 'mate') { set(playing && h.id !== g.playerId ? { selected: h.id!, wheel: { x, y, target: h.id } } : { selected: h.id!, panel: 'profile' }); return; }
    if (h.kind === 'object') { const t = OBJ.get(h.id!)?.type; if (t === 'rulebook') set({ panel: 'rulebook' }); else if (t === 'tv') { const ch = view.world?.nextChannel(); if (ch) s.toast(`LED wall: ${ch}`); return; } else if (t === 'backdrop') { set({ panel: 'show' }); return; } else if (t === 'buzzer' && !playing) { act(pressBuzzer); return; } else if (!playing) { if (t?.startsWith('confess')) set({ panel: 'confessions' }); return; } if (playing && actionsFor(h.id!).length) set({ wheel: { x, y, obj: h.id } }); return; }
    if (playing) act((st) => playerGoto(st, h.x, h.z));
  };
  return <main className={`live v-${cam} ${cam === 'cctv' && !feed ? 'v-wall' : ''} ${panel ? 'has-panel' : ''} ${phone ? 'phone' : ''}`}><Suspense fallback={<div className="loading"><p>Binubuksan ang bahay...</p></div>}><View3D onPick={pick} /></Suspense>
    {!phone && <><TopBar onQuit={() => setAsk(true)} /><Rail /></>}{cam === 'walk' && <WalkHud />}{cam === 'cctv' && <CctvHud />}{phone ? <PhoneHud onQuit={() => setAsk(true)} /> : <><CamBar /><div className="lower"><Ticker /><Dialogue /><SelfHud /><Quick /></div><Radar /><Dock /></>}{!(phone && panel) && <LiveStage phone={phone} />}<Wheel />
    {panel && B && <aside className="panel" aria-label={TITLES[panel]}><header><h2>{TITLES[panel]}</h2><Icon icon={X} label="Isara" onClick={() => set({ panel: null })} /></header><div className="panel-body" key={panel}><B /></div></aside>}
    {g.pendingPick === 'minigame' && <Minigame key={g.season.live?.startedAt} />}{g.pendingPick === 'task' && <TaskGame />}{g.pendingPick === 'nominate' && <Ballot />}{practice && !g.pendingPick && <Practice key={practice} id={practice} />}{g.season.phase === 'finished' && g.season.winner && won && <Winner onClose={() => setWon(false)} />}
    {ask && <Modal title="Bumalik sa menu?" onClose={() => setAsk(false)}><p>Ise-save muna sa Autosave ang season bago umalis.</p><div className="btns"><Btn kind="gold" onClick={() => void quit()}>I-save at umalis</Btn><Btn onClick={() => setAsk(false)}>Manatili</Btn></div></Modal>}</main>;
}
