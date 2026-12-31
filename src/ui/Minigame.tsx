import { useEffect, useMemo, useRef, useState } from 'react';
import type { GameState } from '../sim/types';
import { useGame, useStore } from '../store/game';
import { challengeById, CHALLENGES, PASS, TASK_SHIFTS, WEEKLY_TASKS } from '../data/challenges';
import { VOICE_INFO } from '../data/cast';
import { submitMinigame, submitTask } from '../sim/commands';
import { passIsSafe } from '../sim/show';
import { GAMES, TRIVIA } from '../games/catalog';
import { sfx, speak } from './audio';
import { GameBoard } from './GameBoard';
import { Btn, Modal } from './bits';

type Done = (score: number) => void;
const shuffled = <T,>(a: readonly T[]) => a.map((v) => [Math.random(), v] as const).sort((x, y) => x[0] - y[0]).map((x) => x[1]);
interface Q { q: string; a: string; o: string[] }
function questions(g: GameState): Q[] {
  const mix = <T,>(a: T[]) => a.map((v) => [Math.random(), v] as const).sort((x, y) => x[0] - y[0]).map((x) => x[1]); const hs = mix(g.housemates.filter((h) => h.id !== g.playerId)), qs: Q[] = []; const add = (q: string, a: string, pool: string[]) => { const o = mix([...new Set(pool)].filter((x) => x !== a)).slice(0, 3); if (o.length >= 2) qs.push({ q, a, o: mix([a, ...o]) }); }; const names = g.housemates.map((h) => h.nickname);
  for (const h of hs) mix([() => add(`Sino ang taga-${h.hometown}?`, h.nickname, names.filter((n) => n === h.nickname || g.housemates.find((x) => x.nickname === n)!.hometown !== h.hometown)), () => add(`Ano ang trabaho ni ${h.nickname}?`, h.occupation, g.housemates.map((x) => x.occupation)), () => add(`Ano ang pangarap ni ${h.nickname}?`, h.goal, g.housemates.map((x) => x.goal)), () => add(`Alin ang pinakabagay kay ${h.nickname}?`, VOICE_INFO[h.voice].name, Object.values(VOICE_INFO).map((v) => v.name)), () => add(`Ano ang kinatatakutan ni ${h.nickname}?`, h.fear, g.housemates.map((x) => x.fear))])[0]();
  const w = g.season.challenges.at(-1); if (w) { const won = w.winners.map((i) => g.housemates.find((h) => h.id === i)!.nickname); qs.unshift({ q: `Sino ang isa sa mga nanalo sa ${challengeById(w.challengeId).name}?`, a: won[0], o: mix([won[0], ...mix(names.filter((n) => !won.includes(n))).slice(0, 3)]) }); } return qs.slice(0, 5);
}
const trivia = (): Q[] => shuffled(TRIVIA).slice(0, 5).map(([q, a, ...o]) => ({ q, a, o: shuffled([a, ...o]) }));
const LIMIT = 10;
function Quiz({ done, about }: { done: Done; about: 'cast' | 'trivia' }) {
  const g = useGame(), qs = useMemo(() => (about === 'trivia' ? trivia() : questions(g)), []), [i, setI] = useState(0), [pick, setPick] = useState<string | null>(null), [left, setLeft] = useState(LIMIT), right = useRef(0); // eslint-disable-line react-hooks/exhaustive-deps
  const q = qs[i]; const choose = (o: string) => { if (pick !== null) return; setPick(o); if (o === q.a) { right.current++; sfx('good'); } else sfx('bad'); };
  useEffect(() => { if (pick !== null) return; if (left <= 0) { choose(''); return; } const t = setTimeout(() => setLeft(left - 1), 1000); return () => clearTimeout(t); }); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (pick === null) return; const t = setTimeout(() => { if (i + 1 >= qs.length) done(right.current / qs.length); else { setPick(null); setLeft(LIMIT); setI(i + 1); } }, 1000); return () => clearTimeout(t); }, [pick]); // eslint-disable-line react-hooks/exhaustive-deps
  return <div className="mg"><p className="bhud">Tanong {i + 1} ng {qs.length} · {left}s</p><h3>{q.q}</h3><div className="answers">{q.o.map((o) => <button type="button" key={o} disabled={pick !== null} className={pick !== null ? (o === q.a ? 'right' : o === pick ? 'wrong' : '') : ''} onClick={() => choose(o)}>{o}</button>)}</div></div>;
}

type Mode = 'ligtas' | 'team' | 'reward' | 'task' | 'practice';
const nameOf = (id: string) => (CHALLENGES.find((c) => c.id === id) ?? WEEKLY_TASKS.find((w) => w.id === id)!).name;
/** One playable game from start to score. `onDone` receives the score once the player accepts the result. */
function Play({ id, mode, onDone, onClose }: { id: string; mode: Mode; onDone: Done; onClose?: () => void }) {
  const g = useGame(), [go, setGo] = useState(0), [score, setScore] = useState<number | null>(null), spec = GAMES[id], sole = mode === 'ligtas' && !passIsSafe(g), shift = (g.season.weeklyTask?.plays?.length ?? 0) + 1, need = Math.round(PASS * 100);
  const stake = { ligtas: sole ? `Kaunti na lang kayo: ang panalo lang ang ligtas. Kapag mababa sa ${need}%, siguradong hindi ikaw.` : `${need}% pataas, ligtas ka sa nominasyon. Kapag bumagsak, puwede kang ma-nominate.`, team: `Kapag mababa sa ${need}% at natalo ang team mo, ikaw ang sisisihin sa nominasyon.`, reward: 'Panalo ang may pinakamataas na score.', task: `Laro ${shift} ng ${TASK_SHIFTS}. Kapag mababa sa ${need}% ang average mo, bagsak ang buong bahay at ikaw ang sisisihin.`, practice: 'Ensayo lang. Walang epekto sa season.' }[mode];
  const kind = { ligtas: 'Ligtas Challenge', team: 'Team Challenge', reward: 'Challenge', task: 'Weekly Task', practice: 'Ensayo' }[mode], pass = score !== null && score >= PASS;
  useEffect(() => { if (score !== null) void speak(score >= PASS ? 'pasado' : 'bagsak'); }, [score]);
  const verdict = pass ? { ligtas: sole ? 'Pasado! Pero ang panalo lang ang ligtas. Abangan ang resulta.' : 'Ligtas ka sa susunod na nominasyon!', team: 'Hindi ikaw ang problema ng team.', reward: 'May laban ka rito!', task: 'Ambag na ambag! Umusad ang task ng bahay.', practice: 'Handa ka na, lods.' }[mode] : { ligtas: 'Hindi ka ligtas. Puwede kang ma-nominate.', team: 'Kapag natalo ang team, alam na kung sino ang tuturo-turo.', reward: 'Malabo na ang panalo. Bawi next time.', task: 'Bumaba ang average mo. Bawi bukas bago pa sila magalit.', practice: 'Awit. Isa pa!' }[mode];
  return <Modal title={nameOf(id)} onClose={mode === 'practice' ? onClose : undefined}><div className={`gm ${go && score === null ? 'on' : ''}`}>
    {!go ? <><span className="stick">{kind}</span><p className="how">{spec.how}</p><p className={mode === 'practice' ? 'dim' : 'stake'}>{stake}</p><Btn kind="gold" className="big" onClick={() => setGo(1)}>Game!</Btn></>
      : score === null ? (spec.engine === 'quiz' ? <Quiz key={go} about={spec.about!} done={setScore} /> : <GameBoard key={go} spec={spec} done={setScore} />)
      : <div className="mg"><span className={`verdict ${pass ? 'ok' : 'no'}`}>{pass ? 'PASADO!' : 'BAGSAK!'}</span><h3 className="score">{Math.round(score * 100)}%</h3><p>{verdict}</p>{mode === 'practice' ? <div className="btns"><Btn kind="gold" onClick={() => { setScore(null); setGo(go + 1); }}>Isa pa</Btn><Btn onClick={onClose}>Tama na</Btn></div> : <Btn kind="gold" className="big" onClick={() => onDone(score)}>{mode === 'task' ? 'Balik sa bahay' : 'Tingnan ang resulta'}</Btn>}</div>}</div></Modal>;
}
export function Minigame() {
  const g = useGame(), act = useStore((s) => s.act), c = g.season.live?.challenge; if (!c) return null;
  return <Play id={c.id} mode={c.kind === 'immunity' ? 'ligtas' : challengeById(c.id).mode === 'team' ? 'team' : 'reward'} onDone={(v) => act((s) => submitMinigame(s, v))} />;
}
export function TaskGame() { const g = useGame(), act = useStore((s) => s.act), w = g.season.weeklyTask; return w ? <Play id={w.id} mode="task" onDone={(v) => act((s) => submitTask(s, v))} /> : null; }
export function Practice({ id }: { id: string }) { const set = useStore((s) => s.set), was = useRef(useStore.getState().paused); useEffect(() => { const p = was.current; set({ paused: true }); return () => set({ paused: p }); }, [set]); return <Play id={id} mode="practice" onDone={() => {}} onClose={() => set({ practice: null })} />; }
