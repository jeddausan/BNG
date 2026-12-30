import { useState } from 'react';
import { BookOpen, EyeOff, Gavel, Megaphone, MicOff, ScrollText } from 'lucide-react';
import { useGame, useStore } from '../../store/game';
import type { GameState, PunishId, RuleId, Strictness, Violation } from '../../sim/types';
import { PUNISH, RULE_GROUP, RULES, ruleById, SEVERITY, type RuleGroup } from '../../data/rules';
import { ROOM_NAME } from '../../data/houseLayout';
import { inHouse } from '../../sim/social';
import { fileOf, optionsFor, ruleOn, verdict } from '../../sim/rules';
import { callHearing, decideCase, fileViolation, setStrictness, toggleRule } from '../../sim/commands';
import { Btn, Empty, Face, nick, Pick, Tabs, when } from '../bits';

export const STRICT: [Strictness, string, string][] = [['off', 'Walang rulebook', 'Walang violation ngayong season.'], ['maluwag', 'Maluwag', 'Pinapalampas ang maraming maliit na kaso.'], ['normal', 'Normal', 'Patas na bantay at parusa.'], ['istrikto', 'Istrikto', 'Lahat napapansin. Mabilis umakyat ang parusa.']];
export function StrictPick({ value, onChange }: { value: Strictness; onChange: (v: Strictness) => void }) { return <><div className="tabs" role="group" aria-label="Higpit ng rulebook">{STRICT.map(([k, l]) => <button type="button" key={k} aria-pressed={value === k} onClick={() => onChange(k)}>{l}</button>)}</div><p className="dim">{STRICT.find((s) => s[0] === value)![2]}</p></>; }
export const Sev = ({ v }: { v: number }) => <span className={`sev s${v}`}>{SEVERITY[v]}</span>;
const PEN = { chores: 'Dagdag-toka', repair: 'Kumpunihin ang nasira', privilege: 'Walang libangan' };

function Case({ g, v, secret }: { g: GameState; v: Violation; secret?: boolean }) {
  return <article className={`case ${v.status}`}><header><span className="faces">{v.who.map((i) => <Face key={i} h={g.housemates.find((h) => h.id === i)!} size={30} />)}</span><span className="grow"><b>{v.who.map((i) => nick(g, i)).join(' at ')}</b><small>{ruleById(v.rule).name} · {ROOM_NAME[v.room]} · {when(v.t)}</small></span><Sev v={v.severity} /></header><p>{v.evidence}</p>
    {v.status === 'resolved' && v.punish && <p className="hatol"><Gavel size={13} /> {PUNISH[v.punish].name}{secret && <small> · {v.by === 'producer' ? 'hatol mo' : 'hatol ni Yah'}</small>}</p>}{v.status === 'dismissed' && <p className="dim">Pinalampas.</p>}{secret && v.witnesses.length > 0 && <p className="dim">Nakakita: {v.witnesses.map((w) => nick(g, w)).join(', ')}</p>}</article>;
}
/** What opens when someone clicks the book in the living area. Housemates only see cases already announced. */
export function Rulebook() {
  const g = useGame(), [tab, setTab] = useState<'rules' | 'book'>('rules'), said = g.discipline.log.filter((v) => v.status === 'resolved').reverse(), off = g.season.rules.strictness === 'off';
  return <><div className="booth"><BookOpen size={20} /><p>{off ? 'Nakasara ang rulebook ngayong season.' : `${RULES.filter((r) => ruleOn(g, r.id)).length} patakaran ang umiiral. ${said.length} violation na ang naanunsyo.`}</p></div><Tabs label="Rulebook" value={tab} onChange={setTab} tabs={[['rules', 'Mga patakaran'], ['book', 'Book of Violations']]} />
    {tab === 'rules' ? (Object.keys(RULE_GROUP) as RuleGroup[]).map((k) => <section key={k}><h4>{RULE_GROUP[k]}</h4>{RULES.filter((r) => r.group === k).map((r) => <div key={r.id} className={`rule ${ruleOn(g, r.id) ? '' : 'off'}`}><span className="grow"><b>{r.name}</b><small>{r.text}</small></span><Sev v={r.severity} /></div>)}</section>)
      : <>{said.slice(0, 40).map((v) => <Case key={v.id} g={g} v={v} />)}{!said.length && <Empty>Malinis pa ang libro. Tingnan natin kung hanggang kailan.</Empty>}</>}</>;
}
/** Profile block: public strike count plus any punishment still being served. */
export function Strikes({ id }: { id: string }) {
  const g = useGame(), f = fileOf(g, id), act = f.penalties.filter((p) => p.status === 'active'), h = g.housemates.find((x) => x.id === id)!; if (g.season.rules.strictness === 'off') return null; const said = f.log.filter((v) => v.status === 'resolved');
  return <section><h4>Violations <b>{said.length}</b></h4><div className="strikes" role="img" aria-label={`${f.points} puntos ngayong linggo. Walo ang awtomatikong nominasyon.`}>{Array.from({ length: 8 }, (_, i) => <i key={i} className={i < f.points ? (f.points >= 6 ? 'hot' : 'on') : ''} />)}<small>{Math.min(f.points, 99)}/8 bago ang awtomatikong nominasyon</small></div>
    {!h.mic && h.status === 'in' && <p className="tagline hot"><MicOff size={14} /> Walang suot na lapel</p>}{g.discipline.autoNominees.includes(id) && <p className="tagline hot"><Gavel size={14} /> Awtomatikong nominado sa susunod na botohan</p>}{act.map((p) => <p key={p.id} className="tagline"><ScrollText size={14} /> {PEN[p.kind]}{p.kind !== 'privilege' && `: ${p.progress}/${p.goal}`} hanggang {when(p.until)}</p>)}
    {said.length > 0 && <details><summary>Tingnan ang mga kaso</summary>{[...said].reverse().slice(0, 8).map((v) => <Case key={v.id} g={g} v={v} />)}</details>}</section>;
}
function Decide({ g, v }: { g: GameState; v: Violation }) {
  const act = useStore((s) => s.act), sug = verdict(g, v), [p, setP] = useState<PunishId>(v.punish ?? sug), opts = optionsFor(g, v);
  return <div className="decide"><Case g={g} v={v} secret /><Pick label={`Hatol (payo ni Yah: ${PUNISH[sug].name})`} value={p} onChange={(x) => setP(x as PunishId)}>{opts.map((o) => <option key={o} value={o}>{PUNISH[o].name}</option>)}</Pick><p className="dim">{PUNISH[p].text}</p><div className="btns"><Btn kind="gold" icon={Megaphone} onClick={() => act((s) => decideCase(s, v.id, p))}>Ihatol</Btn><Btn icon={EyeOff} onClick={() => act((s) => decideCase(s, v.id, 'dismiss'))}>Palampasin</Btn></div></div>;
}
/** Producer-only file: pending cases, private history, and this season's rules. */
export function Discipline() {
  const g = useGame(), act = useStore((s) => s.act), sel = useStore((s) => s.selected), cast = inHouse(g), [who, setWho] = useState(sel ?? ''), [rule, setRule] = useState<RuleId>('whisper'), [view, setView] = useState(''); const open = g.discipline.log.filter((v) => v.status === 'pending'), target = cast.some((c) => c.id === who) ? who : cast[0]?.id ?? '', hist = g.discipline.log.filter((v) => v.status !== 'pending' && (!view || v.who.includes(view))).slice(-40).reverse(), R = g.season.rules;
  return <><section><h4>Nakabinbing kaso {open.length > 0 && <b>{open.length}</b>}</h4>{open.map((v) => <Decide key={v.id} g={g} v={v} />)}{open.length ? <Btn kind="pink" icon={Gavel} onClick={() => act(callHearing)}>Ipatawag ang buong bahay</Btn> : <Empty>Walang kaso ngayon. Kapag mayroon, may tatlong oras ka bago magpasya si Yah.</Empty>}</section>
    <section><h4>Magtala ng violation</h4><div className="cols2"><Pick label="Housemate" value={target} onChange={setWho}>{cast.map((c) => <option key={c.id} value={c.id}>{c.nickname}</option>)}</Pick><Pick label="Patakaran" value={rule} onChange={(x) => setRule(x as RuleId)}>{RULES.map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}</Pick></div><Btn icon={ScrollText} onClick={() => act((s) => fileViolation(s, target, rule))}>Itala</Btn></section>
    <section><h4>Pribadong record</h4>{[...cast].sort((a, b) => fileOf(g, b.id).points - fileOf(g, a.id).points).map((h) => { const f = fileOf(g, h.id); return <button type="button" key={h.id} className="row" aria-pressed={view === h.id} onClick={() => setView(view === h.id ? '' : h.id)}><Face h={h} size={32} /><span className="grow"><b>{h.nickname}</b><small>{f.total} kaso sa season{f.penalties.some((p) => p.status === 'active') ? ' · may parusa' : ''}</small></span><strong>{f.points} pts</strong></button>; })}{hist.map((v) => <Case key={v.id} g={g} v={v} secret />)}</section>
    <section><h4>Higpit ngayong season</h4><StrictPick value={R.strictness} onChange={(v) => act((s) => setStrictness(s, v))} />{RULES.map((r) => <label key={r.id} className="toggle"><span><b>{r.name}</b></span><input type="checkbox" role="switch" checked={!R.offRules.includes(r.id)} disabled={R.strictness === 'off'} onChange={() => act((s) => toggleRule(s, r.id))} /></label>)}</section></>;
}
