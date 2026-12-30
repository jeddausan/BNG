import { useEffect, useMemo, useRef, useState } from 'react';
import { Crown, Heart, Star, Zap } from 'lucide-react';
import type { GameState } from '../sim/types';
import { useGame, useStore } from '../store/game';
import { challengeById } from '../data/challenges';
import { VOICE_INFO } from '../data/cast';
import { submitMinigame } from '../sim/commands';
import { sfx } from './audio';
import { Btn, Modal } from './bits';

type Done = (score: number) => void;
function Timing({ done }: { done: Done }) {
  const [n, setN] = useState(0), [msg, setMsg] = useState('Pindutin kapag nasa ginto ang marker.'), scores = useRef<number[]>([]), bar = useRef<HTMLElement>(null), t0 = useRef(performance.now()), lock = useRef(false); const T = 5, pos = () => { const t = (performance.now() - t0.current) / 1000, sp = 0.62 + n * 0.15, v = (t * sp) % 2; return v > 1 ? 2 - v : v; };
  useEffect(() => { let id = 0; const f = () => { if (bar.current && !lock.current) bar.current.style.left = `${pos() * 100}%`; id = requestAnimationFrame(f); }; f(); return () => cancelAnimationFrame(id); });
  const hit = () => { if (lock.current || n >= T) return; lock.current = true; const d = Math.abs(pos() - 0.5), s = Math.max(0, 1 - d / 0.34); scores.current.push(s); sfx(s > 0.6 ? 'good' : 'bad'); setMsg(s > 0.88 ? 'Perfect! Dasurv!' : s > 0.6 ? 'Ayos!' : s > 0.25 ? 'Pwede na.' : 'Luh, sablay.'); setTimeout(() => { lock.current = false; t0.current = performance.now(); if (n + 1 >= T) done(scores.current.reduce((a, b) => a + b, 0) / T); else setN(n + 1); }, 650); };
  return <div className="mg"><p aria-live="polite">{msg}</p><div className="timing"><span className="zone" /><i ref={bar} /></div><p className="dim">Subok {Math.min(n + 1, T)} ng {T}</p><Btn kind="pink" className="big" onClick={hit} autoFocus>Ngayon na!</Btn></div>;
}
const PADS = [[Crown, 'Korona'], [Heart, 'Puso'], [Star, 'Bituin'], [Zap, 'Kidlat']] as const;
function Memory({ done }: { done: Done }) {
  const seq = useMemo(() => Array.from({ length: 7 }, () => Math.floor(Math.random() * 4)), []), [len, setLen] = useState(3), [lit, setLit] = useState(-1), [input, setInput] = useState(0), [mine, setMine] = useState(false), [end, setEnd] = useState(false);
  useEffect(() => { if (end) return; setMine(false); setInput(0); let i = 0; const ids: number[] = []; const step = () => { if (i >= len) { setLit(-1); setMine(true); return; } setLit(seq[i]); sfx('tap'); ids.push(window.setTimeout(() => setLit(-1), 380)); i++; ids.push(window.setTimeout(step, 620)); }; ids.push(window.setTimeout(step, 700)); return () => ids.forEach(clearTimeout); }, [len, seq, end]);
  const finish = (s: number) => { setEnd(true); setMine(false); setTimeout(() => done(s), 700); }; const tap = (k: number) => { if (!mine) return; if (seq[input] !== k) { sfx('bad'); finish(((len - 3) + input / len) / 5); return; } sfx('tap'); if (input + 1 === len) { if (len === 7) finish(1); else { sfx('good'); setMine(false); setTimeout(() => setLen(len + 1), 450); } } else setInput(input + 1); };
  return <div className="mg"><p aria-live="polite">{end ? 'Tapos na!' : mine ? `Ulitin ang pagkakasunod. ${input}/${len}` : 'Tandaan ang pagkakasunod...'}</p><div className="pads">{PADS.map(([I, l], k) => <button type="button" key={l} aria-label={l} disabled={!mine} className={`pad p${k} ${lit === k ? 'lit' : ''}`} onClick={() => tap(k)}><I size={30} /></button>)}</div></div>;
}
interface Q { q: string; a: string; o: string[] }
function questions(g: GameState): Q[] {
  const mix = <T,>(a: T[]) => a.map((v) => [Math.random(), v] as const).sort((x, y) => x[0] - y[0]).map((x) => x[1]); const hs = mix(g.housemates.filter((h) => h.id !== g.playerId)), qs: Q[] = []; const add = (q: string, a: string, pool: string[]) => { const o = mix([...new Set(pool)].filter((x) => x !== a)).slice(0, 3); if (o.length >= 2) qs.push({ q, a, o: mix([a, ...o]) }); }; const names = g.housemates.map((h) => h.nickname);
  for (const h of hs) mix([() => add(`Sino ang taga-${h.hometown}?`, h.nickname, names.filter((n) => n === h.nickname || g.housemates.find((x) => x.nickname === n)!.hometown !== h.hometown)), () => add(`Ano ang trabaho ni ${h.nickname}?`, h.occupation, g.housemates.map((x) => x.occupation)), () => add(`Ano ang pangarap ni ${h.nickname}?`, h.goal, g.housemates.map((x) => x.goal)), () => add(`Alin ang pinakabagay kay ${h.nickname}?`, VOICE_INFO[h.voice].name, Object.values(VOICE_INFO).map((v) => v.name)), () => add(`Ano ang kinatatakutan ni ${h.nickname}?`, h.fear, g.housemates.map((x) => x.fear))])[0]();
  const w = g.season.challenges.at(-1); if (w) { const won = w.winners.map((i) => g.housemates.find((h) => h.id === i)!.nickname); qs.unshift({ q: `Sino ang isa sa mga nanalo sa ${challengeById(w.challengeId).name}?`, a: won[0], o: mix([won[0], ...mix(names.filter((n) => !won.includes(n))).slice(0, 3)]) }); } return qs.slice(0, 5);
}
function Quiz({ done }: { done: Done }) {
  const g = useGame(), qs = useMemo(() => questions(g), []), [i, setI] = useState(0), [pick, setPick] = useState<string | null>(null), right = useRef(0); // eslint-disable-line react-hooks/exhaustive-deps
  const q = qs[i]; const choose = (o: string) => { if (pick) return; setPick(o); if (o === q.a) { right.current++; sfx('good'); } else sfx('bad'); setTimeout(() => { setPick(null); if (i + 1 >= qs.length) done(right.current / qs.length); else setI(i + 1); }, 900); };
  return <div className="mg"><p className="dim">Tanong {i + 1} ng {qs.length}</p><h3>{q.q}</h3><div className="answers">{q.o.map((o) => <button type="button" key={o} className={pick ? (o === q.a ? 'right' : o === pick ? 'wrong' : '') : ''} onClick={() => choose(o)}>{o}</button>)}</div></div>;
}
export function Minigame() {
  const g = useGame(), act = useStore((s) => s.act), c = g.season.live?.challenge, [go, setGo] = useState(false), [score, setScore] = useState<number | null>(null); if (!c) return null; const d = challengeById(c.id), G = { timing: Timing, memory: Memory, quiz: Quiz }[d.minigame];
  const how = { timing: 'Pindutin ang button kapag nasa gitna ang marker. Limang subok, pabilis nang pabilis.', memory: 'Tandaan at ulitin ang pagkakasunod ng ilaw. Humahaba bawat round.', quiz: 'Limang tanong tungkol sa mga kasama mo sa bahay. Nakinig ka ba?' }[d.minigame];
  return <Modal title={d.name}>{!go ? <><p>{d.instructions}</p><ul className="rules">{d.rules.map((r) => <li key={r}>{r}</li>)}</ul><p className="tagline gold">{how}</p><p className="dim">Kasama sa score ang skills, mood at energy ng housemate mo.</p><Btn kind="gold" className="big" onClick={() => setGo(true)}>Game!</Btn></> : score === null ? <G done={setScore} /> : <div className="mg"><h3 className="score">{Math.round(score * 100)}%</h3><p>{score > 0.8 ? 'Grabe ka! Kinabahan ang mga kalaban.' : score > 0.5 ? 'Solid. May laban ka rito.' : 'Bawi na lang sa skills at dasal.'}</p><Btn kind="gold" className="big" onClick={() => act((s) => submitMinigame(s, score))}>Tingnan ang resulta</Btn></div>}</Modal>;
}
