import { GAME } from '../data/brand';
import { useState } from 'react';
import { BookOpen, ChevronDown, Crown, Gavel, Megaphone, Music, Shield, Swords, Trophy, Vote } from 'lucide-react';
import { useGame, useStore } from '../store/game';
import { challengeById, CATEGORY_LABEL } from '../data/challenges';
import { PUNISH, ruleById } from '../data/rules';
import { H, rel, relLabel } from '../sim/social';
import { nominable, voteShare } from '../sim/show';
import { submitNomination } from '../sim/commands';
import { Btn, Face, Icon, Logo, Modal, nick, pct, short, usePortrait } from './bits';
import { sfx } from './audio';

const HEAD = { welcome: ['Pagpasok ng housemates', Megaphone], announce: ['Anunsyo ni Yah', Megaphone], party: ['Pool Party', Music], challenge: ['Challenge', Trophy], nomination: ['Nomination Night', Vote], hearing: ['Book of Violations', BookOpen], eviction: ['Eviction Night', Swords], finale: ['Grand Finale', Crown] } as const;
/** Lower-third for live show moments. The house stays visible behind it. */
/** On phones the event is a single line until it is tapped, except for the results everyone waits for. */
export function LiveStage({ phone }: { phone?: boolean }) {
  const [pick, setPick] = useState<[string, boolean] | null>(null); const g = useGame(), hidden = useStore((s) => s.hiddenLive), set = useStore((s) => s.set), L = g.season.live; if (!L || g.season.phase === 'finished') return null; const [title, I] = HEAD[L.kind], S = g.season, share = voteShare(g);
  const at = `${L.startedAt}${L.stage}`, shown = phone ? (pick?.[0] === at ? pick[1] : L.stage === 'reveal' && ['eviction', 'nomination', 'challenge', 'finale'].includes(L.kind)) : hidden !== L.startedAt; const show = (on: boolean) => (phone ? setPick([at, on]) : set({ hiddenLive: on ? null : L.startedAt }));
  if (!shown) return <button type="button" className="live-pill" onClick={() => show(true)}><I size={14} /> {title}</button>;
  const people = (ids: string[], note?: (id: string) => string, cls = '') => <div className={`lineup ${cls}`}>{ids.map((id) => <figure key={id}><Face h={H(g, id)} size={54} /><figcaption><b>{nick(g, id)}</b>{note && <small>{note(id)}</small>}</figcaption></figure>)}</div>; let body;
  if (L.kind === 'challenge') {
    const c = L.challenge!, d = challengeById(c.id), ids = Object.keys(c.rounds[0] ?? {}), sum = (id: string) => c.rounds.reduce((x, r) => x + (r[id] ?? 0), 0); const lead = [...ids].sort((a, b) => sum(b) - sum(a)).slice(0, 6);
    body = L.results ? <><h2>{L.results.winners.map((i) => nick(g, i)).join(', ')}, panalo!</h2>{people(L.results.winners.slice(0, 6), undefined, 'win')}{L.results.player && <p className={`verdict ${L.results.player.pass ? 'ok' : 'no'}`}>Ikaw: {pct(L.results.player.score)}. {L.results.player.safe ? 'Ligtas ka!' : L.results.player.pass ? 'Pasado!' : L.results.kind === 'immunity' ? 'Bagsak, hindi ka ligtas.' : 'Bagsak.'}</p>}<p><b>Premyo:</b> {L.results.reward}</p><p className="dim">{L.results.consequence}</p></>
      : <><h2>{d.name}</h2><p>{CATEGORY_LABEL[d.category]} · {c.kind === 'immunity' ? 'Ligtas Challenge' : 'Reward'} · {d.mode === 'team' ? 'Pang-team' : 'Kanya-kanya'}{c.rounds.length ? ` · Round ${c.rounds.length} ng 3` : ''}</p>{!c.rounds.length ? <><p>{d.instructions}</p><ul className="rules">{d.rules.map((r) => <li key={r}>{r}</li>)}</ul></> : people(lead, (id) => `${sum(id)} pts`)}</>;
  } else if (L.kind === 'nomination') {
    const voter = L.order?.filter((i) => H(g, i).status === 'in')[L.cursor ?? 0]; body = L.stage === 'reveal' ? <><h2>Mga nominado</h2>{people(S.nominees, (id) => (S.nominations.at(-1)?.auto?.includes(id) ? 'Dahil sa violation' : `${S.nominations.at(-1)?.points[id] ?? 0} puntos`), 'bad')}{g.playerId && S.nominees.includes(g.playerId) && !!S.fails?.length && <p className="verdict no slim">Nominado ka! Bumagsak ka sa: {S.fails.map((k) => ({ task: 'Weekly Task', ligtas: 'Ligtas Challenge', team: 'Team Challenge' })[k]).join(', ')}.</p>}<p>Bukas na ang botohan ng bayan.{S.voting?.double ? ' Double eviction ngayong linggo!' : ''}</p></>
      : <><h2>{L.stage === 'summon' ? 'Pumunta sa sala, mga housemate' : `${voter ? nick(g, voter) : ''}, nasa Confession Room ka na`}</h2><p>{L.ballots?.length ?? 0} sa {L.order?.length ?? 0} ang nakaboto.{S.immune.length > 0 && ` Ligtas: ${S.immune.map((i) => nick(g, i)).join(', ')}.`}</p></>;
  } else if (L.kind === 'hearing') {
    const v = g.discipline.log.find((x) => x.id === L.cases?.[Math.max(0, (L.cursor ?? 1) - 1)]); body = v && v.status === 'resolved' && L.cursor ? <><h2>{ruleById(v.rule).name}</h2>{people(v.who)}<p>{v.evidence}</p><p className="hatol"><Gavel size={15} /> {PUNISH[v.punish!].name}. {PUNISH[v.punish!].text}</p></> : <><h2>Tumahimik muna ang lahat</h2><p>{L.message}</p></>;
  } else if (L.kind === 'eviction') {
    body = L.evictees ? <><h2>{L.evictees.map((i) => nick(g, i)).join(' at ')}, ikaw ang lalabas ng {GAME}</h2>{people(L.evictees, (id) => `${pct(share[id] ?? 0)} ng boto`, 'bad')}</> : S.voting ? <><h2>Sino ang lalabas ngayong gabi?</h2>{people(S.voting.nominees)}<p>{short(Object.values(S.voting.tally).reduce((a, b) => a + b, 0))} boto ang pumasok.</p></> : <><h2>Walang lalabas ngayong linggo</h2><p>{L.message ?? 'Huminga muna kayo. Tuloy ang laban bukas.'}</p></>;
  } else if (L.kind === 'finale') { const done = L.ranking?.slice(0, L.cursor) ?? []; body = done.length ? <><h2>{nick(g, done[done.length - 1])}</h2>{people(done, (id) => `${H(g, id).placement} placer, ${pct(share[id] ?? 0)}`)}</> : <><h2>Isa lang ang Big Winner</h2>{people(S.voting?.nominees ?? [])}<p>Naghahalo ang kaba at glitter.</p></>; }
  else body = <><h2>{L.kind === 'party' ? 'Isang gabi na walang laro' : 'Mabuhay, mga housemate!'}</h2><p>{L.message ?? 'Tugtog, sayaw at kaunting banat sa tabi ng pool.'}</p></>;
  return <section className={`stage ${L.kind}`} aria-live="polite"><header><I size={16} /><b>{title}</b><span className="onair">LIVE</span><Icon icon={ChevronDown} label="Itago muna" onClick={() => show(false)} /></header>{body}</section>;
}
/** The player's own ballot, two different housemates: two points, then one. */
export function Ballot() {
  const g = useGame(), act = useStore((s) => s.act), [p, setP] = useState<string[]>([]), me = g.playerId!, open = nominable(g, me); const tap = (id: string) => { sfx('tap'); setP(p.includes(id) ? p.filter((x) => x !== id) : [...p.slice(-1), id]); };
  return <Modal title="Sino ang inino-nominate mo?" wide><p>Una, 2 puntos. Ikalawa, 1 punto. Sa iyo at kay Yah lang ito{g.season.live?.message ? '... o iyon ang akala mo' : ''}.</p><div className="ballot">{open.map((h) => { const i = p.indexOf(h.id); return <button type="button" key={h.id} aria-pressed={i >= 0} onClick={() => tap(h.id)}><Face h={h} size={56} />{i >= 0 && <em>{2 - i}</em>}<b>{h.nickname}</b><small>{relLabel(g, me, h.id)} ({Math.round(rel(g, me, h.id).friendship)})</small></button>; })}</div>{g.season.immune.length > 0 && <p className="dim"><Shield size={13} /> Hindi puwede ang ligtas: {g.season.immune.map((i) => nick(g, i)).join(', ')}</p>}<Btn kind="gold" className="big" disabled={p.length < 2} onClick={() => act((s) => submitNomination(s, p[0], p[1]))}>Isumite ang boto</Btn></Modal>;
}
export function Winner({ onClose }: { onClose: () => void }) {
  const g = useGame(), go = useStore((s) => s.go), set = useStore((s) => s.set), quit = useStore((s) => s.quit), w = H(g, g.season.winner!), src = usePortrait(w, 'full', 'laugh'), rest = g.housemates.filter((h) => h.placement && h.id !== w.id).sort((a, b) => a.placement! - b.placement!).slice(0, 3);
  return <Modal title="Big Winner" wide onClose={onClose}><div className="winner"><div className="podium">{src && <img src={src} alt="" />}<Crown size={46} fill="currentColor" /></div><div><Logo small /><h2>{w.name}</h2><p className="quote">“{w.tagline}”</p><p>Nag-uwi ng ₱{g.season.rules.prize.toLocaleString('en-US')} matapos ang {g.season.week} linggo, {w.stats.convos} usapan, {w.stats.fights} away at {w.stats.timesNominated} nominasyon.</p>{rest.map((h) => <div className="row flat" key={h.id}><span className="rank">{h.placement}</span><Face h={h} size={34} /><span className="grow"><b>{h.nickname}</b></span></div>)}<div className="btns"><Btn kind="gold" onClick={() => { void quit().then(() => go('new')); }}>Bagong season</Btn><Btn onClick={() => { set({ panel: 'stats' }); onClose(); }}>Season stats</Btn></div></div></div></Modal>;
}
