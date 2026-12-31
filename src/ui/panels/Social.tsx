import { TOPIC_TAG } from '../../dialogue/confessions';
import { HASHTAG } from '../../data/brand';
import { useState } from 'react';
import { Flame, Heart, Mic, Repeat2, Swords, HeartHandshake } from 'lucide-react';
import { useGame, useStore } from '../../store/game';
import { REL_DIMS, type IntentId, type RelDim } from '../../sim/types';
import { INTENTS } from '../../sim/conversation';
import { H, inHouse, rel, relLabel, warmth } from '../../sim/social';
import { ROOM_NAME } from '../../data/houseLayout';
import { voteShare } from '../../sim/show';
import { castVote } from '../../sim/commands';
import { Bar, Btn, clock, day, DIM, Empty, Face, nick, pct, Pick, short, Tabs, when } from '../bits';

const DCOL: Record<RelDim, string | undefined> = { friendship: undefined, trust: 'var(--sky)', respect: 'var(--violet)', attraction: 'var(--pink)', jealousy: 'var(--gold)', resentment: 'var(--bad)', rivalry: '#ff8a3d', loyalty: 'var(--good)' };
export function Relations() {
  const g = useGame(), sel = useStore((s) => s.selected), set = useStore((s) => s.set), [open, setOpen] = useState<string | null>(null), h = g.housemates.find((x) => x.id === sel); if (!h) return null; const others = g.housemates.filter((o) => o.id !== h.id && (o.status !== 'evicted')).sort((a, b) => warmth(g, h.id, b.id) - warmth(g, h.id, a.id));
  const own = g.mode !== 'housemate' || h.id === g.playerId;
  return <>
    <div className="strip" role="group" aria-label="Pumili ng housemate">{g.housemates.filter((x) => x.status !== 'evicted').map((o) => <button type="button" key={o.id} aria-pressed={o.id === h.id} aria-label={o.nickname} onClick={() => { set({ selected: o.id }); setOpen(null); }}><Face h={o} size={36} /></button>)}</div>
    <h3>Pananaw ni {h.nickname}</h3>{!own && <p className="dim">Hula mo lang ito batay sa kilos niya. Hindi mo makikita ang eksaktong numero.</p>}
    <div>{others.map((o) => { const r = rel(g, h.id, o.id), isOpen = open === o.id; return <div key={o.id} className={`relcard ${isOpen ? 'open' : ''}`}><button type="button" className="row" aria-expanded={isOpen} disabled={!own} onClick={() => setOpen(isOpen ? null : o.id)}><Face h={o} size={36} /><span className="grow"><b>{o.nickname}</b><small>{relLabel(g, h.id, o.id)}</small></span>{own && <span className="mini"><i style={{ width: `${Math.abs(r.friendship) / 2}%`, [r.friendship < 0 ? 'right' : 'left']: '50%', background: r.friendship < 0 ? 'var(--bad)' : 'var(--good)' }} /></span>}</button>
      {isOpen && <div className="reldetail">{REL_DIMS.map((d) => <Bar key={d} label={DIM[d]} min={d === 'friendship' ? -100 : 0} value={r[d]} color={DCOL[d]} />)}{g.mode !== 'housemate' && <p className="dim">Balik kay {h.nickname}: {relLabel(g, o.id, h.id)} ({Math.round(rel(g, o.id, h.id).friendship)})</p>}<h4>Pinagdaanan</h4>{r.history.length ? <ul className="list">{[...r.history].reverse().slice(0, 8).map((x, i) => <li key={i} className={x.delta < 0 ? 'neg' : 'pos'}><span>{x.text}</span><small>{when(x.t)} · {x.delta > 0 ? '+' : ''}{Math.round(x.delta)}</small></li>)}</ul> : <p className="dim">Wala pang malaking nangyari sa kanila.</p>}</div>}</div>; })}</div>
    {g.couples.length > 0 && <section><h4>Mag-jowa sa bahay</h4>{g.couples.map((c) => <p key={c.name} className="tagline"><Heart size={14} fill="currentColor" /> {nick(g, c.a)} at {nick(g, c.b)} <b>#{c.name}</b></p>)}</section>}
    {g.alliances.length > 0 && g.mode !== 'housemate' && <section><h4>Mga alyansa</h4>{g.alliances.map((a) => <p key={a.id} className="tagline alt"><HeartHandshake size={14} /> {a.name}: {a.members.map((m) => nick(g, m)).join(', ')}</p>)}</section>}
    {g.playerId && g.alliances.some((a) => a.members.includes(g.playerId!)) && <section><h4>Alyansa mo</h4>{g.alliances.filter((a) => a.members.includes(g.playerId!)).map((a) => <p key={a.id} className="tagline alt"><HeartHandshake size={14} /> {a.name}: {a.members.map((m) => nick(g, m)).join(', ')}</p>)}</section>}
  </>;
}

export function Log() {
  const g = useGame(), [who, setWho] = useState(''), [kind, setKind] = useState<'talk' | 'event'>('talk'), log = g.chatLog.filter((l) => !who || l.who === who || l.to === who).slice(-120), byConvo = new Map<number, typeof log>(); for (const l of log) { const x = byConvo.get(l.convo); if (x) x.push(l); else byConvo.set(l.convo, [l]); } const groups = [...byConvo.values()]; const ev = g.events.filter((e) => !['chat', 'joke', 'nap', 'confession'].includes(e.type) && (!who || e.who.includes(who))).slice(-60).reverse();
  return <><Tabs label="Uri ng log" value={kind} onChange={setKind} tabs={[['talk', 'Usapan'], ['event', 'Mga nangyari']]} /><Pick label="Housemate" value={who} onChange={setWho}><option value="">Lahat</option>{g.housemates.map((h) => <option key={h.id} value={h.id}>{h.nickname}</option>)}</Pick>
    {kind === 'talk' ? <div className="chat">{groups.reverse().slice(0, 24).map((c) => <article key={c[0].convo}><header><b className={INTENTS[c[0].intent].tone}>{INTENTS[c[0].intent].label}</b><small>{ROOM_NAME[c[0].room]} · {when(c[0].t)}</small></header>{c.map((l, i) => <div key={i} className={l.who === c[0].who ? 'l' : 'l r'}><Face h={H(g, l.who)} size={30} /><p><b>{nick(g, l.who)}</b>{l.text}</p></div>)}</article>)}{!groups.length && <Empty>Tahimik pa ang bahay. Hintayin ang unang chismis.</Empty>}</div>
      : <ul className="list">{ev.map((e) => <li key={e.id} className={e.valence < 0 ? 'neg' : 'pos'}><span>{e.text}</span><small>{when(e.t)}</small></li>)}{!ev.length && <Empty>Wala pang malaking nangyari.</Empty>}</ul>}</>;
}

export function Confessions() {
  const g = useGame(), [who, setWho] = useState(''); const locked = g.mode === 'housemate', list = g.confessions.filter((c) => (locked ? c.who === g.playerId : true) && (!who || c.who === who)).slice(-40).reverse(); const fresh = g.confessions.filter((c) => !c.seen).length;
  return <><div className="booth"><h3>Spill mo na, beh!</h3><p><Mic size={16} />{locked ? 'Sa iyo at kay Yah lang ang mga pahayag mo. Hindi mo maririnig ang sa iba.' : `${g.confessions.length} pahayag sa season na ito${fresh ? `, ${fresh} ang hindi mo pa napapanood` : ''}.`}</p><em>Bawal plastic</em></div>
    {!locked && <Pick label="Housemate" value={who} onChange={setWho}><option value="">Lahat</option>{g.housemates.map((h) => <option key={h.id} value={h.id}>{h.nickname}</option>)}</Pick>}
    <div className="confs">{list.map((c) => { const h = H(g, c.who); return <article key={c.id} className={c.seen ? '' : 'new'}><button type="button" aria-label={`Panoorin ang pahayag ni ${h.nickname}`} onClick={() => { c.seen = true; useStore.getState().bump(); }}><Face h={h} size={44} /><span className="grow"><b>{h.nickname}</b><small>{when(c.t)}{c.seen ? '' : ' · Bago'}</small></span>{TOPIC_TAG[c.topic] && <i className="stick">{TOPIC_TAG[c.topic]}</i>}</button><blockquote>{c.text.map((t, i) => <p key={i}>{t}</p>)}</blockquote>{c.yah && <p className="yah"><b>Yah</b>{c.yah}</p>}</article>; })}{!list.length && <Empty>{locked ? 'Wala ka pang chika. Umupo sa trono sa Confession Room at mag-spill.' : 'Wala pang nag-spill. Nagpapakiramdaman pa ang mga ante.'}</Empty>}</div></>;
}

export function Votes() {
  const g = useGame(), act = useStore((s) => s.act), v = g.season.voting; if (!v) return <Empty>Magbubukas ang botohan pagkatapos ng Nomination Night.</Empty>; const share = voteShare(g), ids = [...v.nominees].sort((a, b) => (share[b] ?? 0) - (share[a] ?? 0)), total = Object.values(v.tally).reduce((a, b) => a + b, 0), wait = Math.max(0, ...v.nominees.map((n) => (H(g, n).cooldowns.fanvote ?? 0) - g.time));
  return <div className="votes"><h3>{v.mode === 'winner' ? 'Sino ang Big Winner mo?' : 'Sino ang gusto mong manatili?'}</h3><p className="dim">{short(total)} boto na ang pumasok{v.double ? '. Double eviction ito.' : '.'}{!v.open && ' Sarado na ang botohan.'}</p><div className="vgrid">{ids.map((id, i) => { const h = H(g, id); return <div key={id} className="vcard"><Face h={h} size={76} /><b>{h.nickname}</b><strong>{pct(share[id] ?? 0)}</strong><span className="vbar"><i style={{ width: pct(share[id] ?? 0), background: i === 0 ? 'var(--good)' : i === ids.length - 1 ? 'var(--bad)' : 'var(--gold)' }} /></span><Btn kind="pink" disabled={!v.open || wait > 0} onClick={() => act((s) => castVote(s, id))} aria-label={`Iboto si ${h.nickname}`}>Iboto</Btn></div>; })}</div>{wait > 0 && v.open && <p className="dim">Puwede ka ulit bumoto makalipas ang {Math.ceil(wait)} minuto sa laro.</p>}</div>;
}

export function Social() {
  const g = useGame(), [tab, setTab] = useState<'feed' | 'vote' | 'rank'>('feed'), cast = [...inHouse(g)].sort((a, b) => b.popularity - a.popularity), posts = [...g.social.posts].slice(-60).reverse();
  return <><Tabs label="TrendPH" value={tab} onChange={setTab} tabs={[['feed', 'Feed'], ['vote', 'Botohan'], ['rank', 'Fandom']]} />
    {tab === 'feed' && <><div className="trend"><Flame size={22} /><div><b>TrendPH</b><span>{HASHTAG}</span></div></div><ol className="trends">{g.social.trends.slice(0, 5).map((t) => <li key={t.tag}><b>{t.tag}</b><small>{short(t.posts)} posts</small></li>)}</ol>
      <div className="feed">{posts.map((p) => <article key={p.id}><span className="ava" style={{ background: `hsl(${(p.handle.length * 47 + p.handle.charCodeAt(2) * 13) % 360} 60% 45%)` }} aria-hidden="true">{p.name[0]}</span><div><header><b>{p.name}</b><small>{p.handle} · Day {day(p.t)} {clock(p.t)}</small></header><p>{p.text} {p.tag && <em>{p.tag}</em>}</p><footer><span><Heart size={13} />{short(p.likes)}</span><span><Repeat2 size={13} />{short(p.shares)}</span></footer></div></article>)}{!posts.length && <Empty>Kakasimula pa lang ng show. Paparating na ang mga marites.</Empty>}</div></>}
    {tab === 'vote' && <Votes />}
    {tab === 'rank' && <>{cast.map((h, i) => <div className="row flat" key={h.id}><span className="rank">{i + 1}</span><Face h={h} size={36} /><span className="grow"><b>{h.nickname}</b><small>{short(h.fans)} fans · {h.sentiment > 25 ? 'Mahal ng masa' : h.sentiment > 0 ? 'Gusto ng marami' : h.sentiment > -25 ? 'Hati ang netizens' : 'Bina-bash'}</small></span><strong>{Math.round(h.popularity)}%</strong></div>)}{g.couples.length > 0 && <section><h4>Mga shipper</h4>{g.couples.map((c) => <p key={c.name} className="tagline"><Heart size={14} fill="currentColor" /> Team {c.name}: {short((H(g, c.a).fans + H(g, c.b).fans) * 0.4)} miyembro</p>)}</section>}
      <section><h4>Mainit na isyu</h4>{[...g.events].filter((e) => e.drama >= 50).slice(-4).reverse().map((e) => <p key={e.id} className="tagline hot"><Swords size={14} /> {e.text}</p>)}</section></>}</>;
}
export const intentOptions = (Object.entries(INTENTS) as [IntentId, { label: string }][]).map(([k, v]) => <option key={k} value={k}>{v.label}</option>);
