import { useState } from 'react';
import { Bed, Heart, Lock, Mic, ShowerHead, Smile, Sofa, Users, Utensils, Zap } from 'lucide-react';
import { useGame, useStore } from '../../store/game';
import { VOICE_INFO } from '../../data/cast';
import { doing } from '../../sim/status';
import { callConfession } from '../../sim/commands';
import { inHouse, memoryStrength, rel, relLabel, warmth } from '../../sim/social';
import { NEEDS, SKILLS, TRAITS, EMOTIONS, type NeedId } from '../../sim/types';
import { ROOM_NAME, roomAt } from '../../data/houseLayout';
import { Strikes } from './Rules';
import { Bar, Btn, EMO, Empty, Face, NEED, SKILL, Tabs, TRAIT, moodInk, nick, short, when } from '../bits';

export const NEED_ICON = { hunger: Utensils, energy: Zap, hygiene: ShowerHead, fun: Smile, social: Users, comfort: Sofa } satisfies Record<NeedId, unknown>;
export function Profile() {
  const g = useGame(), sel = useStore((s) => s.selected), act = useStore((s) => s.act), set = useStore((s) => s.set), [tab, setTab] = useState<'now' | 'about' | 'mem'>('now'); const h = g.housemates.find((x) => x.id === sel); if (!h) return <Empty>Pumili ng housemate.</Empty>;
  const v = VOICE_INFO[h.voice], mine = g.mode !== 'housemate' || h.id === g.playerId, inn = h.status === 'in'; const close = inHouse(g).filter((o) => o.id !== h.id).sort((a, b) => Math.abs(warmth(g, h.id, b.id)) - Math.abs(warmth(g, h.id, a.id))).slice(0, 4); const secretOut = mine || g.rumors.some((r) => r.kind === 'secret' && r.about === h.id && (r.exposed || r.knownBy.includes(g.playerId ?? '')));
  const mission = g.season.missions.find((m) => m.who === h.id && m.status === 'active'), emo = EMOTIONS.filter((e) => h.emotions[e] >= 18).sort((a, b) => h.emotions[b] - h.emotions[a]).slice(0, 3);
  return <>
    <div className="who"><Face h={h} size={92} live={inn} mood={h.mood} /><div><h3>{h.name}</h3><p className="quote" style={{ color: v.color }}>“{h.tagline}”</p><p>{h.age} · {h.hometown} · {h.occupation}</p><p className="doing">{doing(g, h)}{inn && !h.asleep && g.time >= h.enterAt ? ` · ${ROOM_NAME[roomAt(h.x, h.z)]}` : ''}</p></div></div>
    <div className="chips"><span className="chip pink"><Heart size={13} fill="currentColor" />{Math.round(h.popularity)}% popularity</span><span className="chip">{short(h.fans)} fans</span><span className="chip" style={{ borderColor: v.color }}>{v.name}</span>{g.season.immune.includes(h.id) && <span className="chip gold">Immune</span>}{g.season.nominees.includes(h.id) && <span className="chip bad">Nominado</span>}</div>
    <Tabs label="Profile" value={tab} onChange={setTab} tabs={[['now', 'Ngayon'], ['about', 'Pagkatao'], ['mem', 'Alaala']]} />
    {tab === 'now' && <>
      <section><h4>Needs</h4>{NEEDS.map((n) => <Bar key={n} label={NEED[n]} icon={NEED_ICON[n]} value={h.needs[n]} />)}</section>
      <section><h4>Mood <b style={{ color: moodInk(h.mood) }}>{h.mood > 66 ? 'Maaliwalas' : h.mood > 38 ? 'Sakto lang' : 'Mabigat'}</b></h4>{emo.length ? <div className="chips">{emo.map((e) => <span className="chip" key={e}>{EMO[e]} {Math.round(h.emotions[e])}</span>)}</div> : <p className="dim">Kalmado, walang matinding nararamdaman.</p>}</section>
      {mission && mine && <section><h4>Secret mission</h4><p>{mission.text}</p><Bar label="Progreso" value={mission.count} max={mission.goal} color="var(--gold)" /></section>}
      <Strikes id={h.id} />
      {inn && close.length > 0 && <section><h4>Pinakamalapit at pinakamainit</h4>{close.map((o) => <button type="button" className="row" key={o.id} onClick={() => set({ selected: o.id })}><Face h={o} size={34} /><span className="grow"><b>{o.nickname}</b><small>{relLabel(g, h.id, o.id)}</small></span><i className={`heat ${warmth(g, h.id, o.id) >= 0 ? 'up' : 'down'}`}>{warmth(g, h.id, o.id) >= 0 ? '+' : ''}{Math.round(rel(g, h.id, o.id).friendship)}</i></button>)}<Btn kind="ghost" onClick={() => set({ panel: 'relations' })}>Buong relasyon</Btn></section>}
      {inn && g.mode !== 'housemate' && <Btn icon={Mic} onClick={() => act((s) => callConfession(s, h.id))}>Ipatawag sa Confession Room</Btn>}
    </>}
    {tab === 'about' && <><p>{h.bio}</p><dl className="facts"><dt>Pangarap</dt><dd>{h.goal}</dd><dt>Takot</dt><dd>{h.fear}</dd><dt>Hilig</dt><dd>{h.hobbies.join(', ')}</dd><dt>Sikreto</dt><dd>{secretOut ? h.secret : <span className="dim"><Lock size={12} /> Hindi mo pa alam.</span>}</dd></dl>
      <section><h4>Ugali</h4>{TRAITS.map((t) => <Bar key={t} label={TRAIT[t]} value={h.traits[t]} color="var(--violet)" />)}</section><section><h4>Skills</h4>{SKILLS.map((t) => <Bar key={t} label={SKILL[t]} value={h.skills[t]} color="var(--sky)" />)}</section></>}
    {tab === 'mem' && (!mine ? <Empty>Sa kanya lang ang mga alaala niya. Kausapin mo para malaman.</Empty> : <ul className="list">{[...h.memories].sort((a, b) => memoryStrength(g, b) - memoryStrength(g, a)).slice(0, 24).map((m) => <li key={m.id} className={m.valence < 0 ? 'neg' : 'pos'}><span>{m.text}{m.who.length ? <b> · {m.who.map((w) => nick(g, w)).join(', ')}</b> : null}</span><small>{when(m.t)}</small></li>)}{!h.memories.length && <Empty>Wala pang alaala. Bagong pasok pa lang.</Empty>}</ul>)}
    {!inn && <p className="dim"><Bed size={13} /> Wala na siya sa bahay.</p>}
  </>;
}
