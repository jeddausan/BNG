import { GAME, SUBTITLE, TAGLINE } from '../data/brand';
import { useEffect, useRef, useState, type ButtonHTMLAttributes, type ReactNode } from 'react';
import { X, type LucideIcon } from 'lucide-react';
import type { EmotionId, GameState, Gender, Housemate, Look, NeedId, RelDim, SkillId, TraitId } from '../sim/types';
import { dominant } from '../sim/social';
import type { Expr } from '../render/character';

export const NEED: Record<NeedId, string> = { hunger: 'Hunger', energy: 'Energy', hygiene: 'Hygiene', fun: 'Fun', social: 'Social', comfort: 'Comfort' };
export const EMO: Record<EmotionId, string> = { happy: 'Masaya', irritated: 'Naiinis', anxious: 'Kinakabahan', embarrassed: 'Nahihiya', lonely: 'Malungkot mag-isa', jealous: 'Nagseselos', proud: 'Proud', sad: 'Malungkot', excited: 'Excited', overwhelmed: 'Pagod na sa lahat' };
export const TRAIT: Record<TraitId, string> = { sociability: 'Palakaibigan', confidence: 'Kumpiyansa', empathy: 'Malasakit', humor: 'Humor', ambition: 'Ambisyon', impulsiveness: 'Padalos-dalos', patience: 'Pasensya', honesty: 'Katapatan' };
export const SKILL: Record<SkillId, string> = { cooking: 'Pagluluto', cleaning: 'Paglilinis', performance: 'Performance', sports: 'Sports', crafting: 'Pagkamalikhain', leadership: 'Pamumuno', negotiation: 'Pakikipag-usap', wits: 'Diskarte' };
export const DIM: Record<RelDim, string> = { friendship: 'Friendship', trust: 'Tiwala', respect: 'Respeto', attraction: 'Kilig', jealousy: 'Selos', resentment: 'Sama ng loob', rivalry: 'Rivalry', loyalty: 'Loyalty' };
export const clock = (t: number) => { const m = Math.floor(t % 1440), h = Math.floor(m / 60); return `${h % 12 || 12}:${String(m % 60).padStart(2, '0')} ${h < 12 ? 'AM' : 'PM'}`; };
export const day = (t: number) => Math.floor(t / 1440) + 1;
export const when = (t: number) => `Day ${day(t)}, ${clock(t)}`;
export const short = (n: number) => (n >= 1e6 ? `${(n / 1e6).toFixed(1)}M` : n >= 1000 ? `${(n / 1000).toFixed(n >= 1e5 ? 0 : 1)}K` : String(Math.round(n)));
export const nick = (g: GameState, id: string) => g.housemates.find((h) => h.id === id)?.nickname ?? '?';
export const pct = (v: number) => `${Math.round(v * 100)}%`;

/** Portraits come from the lazily loaded 3D bundle and are cached there. */
type P = { id: string; look: Look; gender: Gender; age: number };
let mod: Promise<typeof import('../render/portrait')> | null = null;
export function usePortrait(p: P, mode: 'bust' | 'full' = 'bust', expr: Expr = 'happy') {
  const key = JSON.stringify([p.look, p.gender, p.age > 35, mode, expr]), [src, setSrc] = useState('');
  useEffect(() => { let on = true; mod ??= import('../render/portrait'); void mod.then((m) => { if (on) setSrc(m.portrait(p, mode, expr)); }).catch(() => {}); return () => { on = false; }; }, [key]); // eslint-disable-line react-hooks/exhaustive-deps
  return src;
}
const calm: Expr[] = ['happy', 'sad', 'angry', 'laugh', 'worried', 'shy'];
export function Face({ h, size = 44, mood, live }: { h: P & { nickname?: string }; size?: number; mood?: number; live?: boolean }) {
  const d = live ? dominant(h as Housemate) : null, map = { happy: 'happy', irritated: 'angry', anxious: 'worried', embarrassed: 'shy', lonely: 'sad', jealous: 'angry', proud: 'happy', sad: 'sad', excited: 'laugh', overwhelmed: 'worried' } as const; const e = d ? map[d.id] : 'happy'; const src = usePortrait(h, 'bust', calm.includes(e) ? e : 'happy');
  return <span className="face" style={{ width: size, height: size, ['--ring' as string]: mood === undefined ? 'transparent' : moodColor(mood) }}>{src && <img src={src} alt="" draggable={false} />}</span>;
}
export const moodColor = (v: number) => (v > 66 ? 'var(--good)' : v > 38 ? 'var(--gold)' : 'var(--bad)');
/** Same scale for text on light panels, where bright yellow would be unreadable. */
export const moodInk = (v: number) => (v > 66 ? 'var(--good)' : v > 38 ? 'var(--gold2)' : 'var(--bad)');
export const needColor = (v: number) => (v > 55 ? 'var(--good)' : v > 28 ? 'var(--gold)' : 'var(--bad)');

export function Bar({ label, value, min = 0, max = 100, color, show = true, icon: I }: { label: string; value: number; min?: number; max?: number; color?: string; show?: boolean; icon?: LucideIcon }) {
  const zero = min < 0 ? (-min / (max - min)) * 100 : 0, p = ((value - min) / (max - min)) * 100;
  return <div className="bar" role="meter" aria-label={label} aria-valuenow={Math.round(value)} aria-valuemin={min} aria-valuemax={max}><span className="bar-l">{I && <I size={14} />}{label}</span><span className="bar-t"><i style={min < 0 ? { left: `${Math.min(zero, p)}%`, width: `${Math.abs(p - zero)}%`, background: color ?? (value < 0 ? 'var(--bad)' : 'var(--good)') } : { width: `${p}%`, background: color ?? needColor(value) }} /></span>{show && <span className="bar-n">{Math.round(value)}</span>}</div>;
}
export function Slide({ label, value, min = 0, max = 100, onChange }: { label: string; value: number; min?: number; max?: number; onChange: (v: number) => void }) {
  return <label className="slide"><span>{label}</span><input type="range" min={min} max={max} value={Math.round(value)} onChange={(e) => onChange(+e.target.value)} /><b>{Math.round(value)}</b></label>;
}
export function Btn({ kind = 'plain', icon: I, children, className = '', ...r }: { kind?: 'plain' | 'gold' | 'pink' | 'ghost' | 'danger'; icon?: LucideIcon } & ButtonHTMLAttributes<HTMLButtonElement>) { return <button type="button" {...r} className={`btn ${kind} ${className}`}>{I && <I size={16} />}{children}</button>; }
export function Icon({ icon: I, label, on, className = '', ...r }: { icon: LucideIcon; label: string; on?: boolean } & ButtonHTMLAttributes<HTMLButtonElement>) { return <button type="button" aria-label={label} title={label} aria-pressed={on} {...r} className={`icon ${on ? 'on' : ''} ${className}`}><I size={17} /></button>; }
export function Tabs<T extends string>({ value, tabs, onChange, label }: { value: T; tabs: readonly (readonly [T, string])[]; onChange: (v: T) => void; label: string }) { return <div className="tabs" role="tablist" aria-label={label}>{tabs.map(([k, l]) => <button type="button" role="tab" key={k} aria-selected={k === value} onClick={() => onChange(k)}>{l}</button>)}</div>; }
export const Empty = ({ children }: { children: ReactNode }) => <p className="empty">{children}</p>;
export function Pick({ label, value, onChange, children }: { label: string; value: string; onChange: (v: string) => void; children: ReactNode }) { return <label className="field"><span>{label}</span><select value={value} onChange={(e) => onChange(e.target.value)}>{children}</select></label>; }

/** Accessible modal: focuses itself, traps Tab, and closes with Escape when closable. */
export function Modal({ title, onClose, children, wide }: { title: string; onClose?: () => void; children: ReactNode; wide?: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => { const prev = document.activeElement as HTMLElement | null; ref.current?.focus(); return () => prev?.focus?.(); }, []);
  return <div className="scrim" onPointerDown={(e) => { if (e.target === e.currentTarget) onClose?.(); }}><div className={`modal ${wide ? 'wide' : ''}`} role="dialog" aria-modal="true" aria-label={title} tabIndex={-1} ref={ref} onKeyDown={(e) => { if (e.key === 'Escape' && onClose) { e.stopPropagation(); onClose(); } if (e.key === 'Tab') { const f = [...ref.current!.querySelectorAll<HTMLElement>('button:not(:disabled),input,select,textarea,[href]')]; if (!f.length) return; const a = f[0], b = f[f.length - 1]; if (e.shiftKey && (document.activeElement === a || document.activeElement === ref.current)) { e.preventDefault(); b.focus(); } else if (!e.shiftKey && document.activeElement === b) { e.preventDefault(); a.focus(); } } }}><header><h2>{title}</h2>{onClose && <Icon icon={X} label="Isara" onClick={onClose} />}</header>{children}</div></div>;
}
/** Two-step button for destructive actions, so nothing is lost to one stray tap. */
export function Confirm({ label, sure, onYes, icon }: { label: string; sure: string; onYes: () => void; icon?: LucideIcon }) { const [ask, setAsk] = useState(false); useEffect(() => { if (!ask) return; const t = setTimeout(() => setAsk(false), 3500); return () => clearTimeout(t); }, [ask]); return <Btn kind={ask ? 'danger' : 'ghost'} icon={icon} onClick={() => { if (ask) { setAsk(false); onYes(); } else setAsk(true); }}>{ask ? sure : label}</Btn>; }

const SPECKS = [[34, 90, 5], [22, 128, 3], [60, 214, 4], [92, 236, 6], [386, 70, 6], [402, 112, 3], [372, 226, 5], [342, 246, 3], [120, 30, 3], [306, 20, 4], [408, 180, 4], [14, 176, 4]];
/** The name as a throw-up: overspray, thick outline, two-tone fill, drips and a crown. */
export const Logo = ({ small }: { small?: boolean }) => { const cut = GAME.lastIndexOf(' '), a = GAME.slice(0, cut), b = GAME.slice(cut + 1).toUpperCase(); return <div className={`logo ${small ? 'small' : ''}`} role="img" aria-label={`${GAME} ${SUBTITLE}`}>
  <svg viewBox="0 -16 420 300" aria-hidden="true"><defs><linearGradient id="lgA" x2="0" y2="1"><stop offset=".2" stopColor="#ffe600" /><stop offset=".9" stopColor="#ff7a1a" /></linearGradient><linearGradient id="lgB" x2="0" y2="1"><stop offset=".15" stopColor="#ff4fa0" /><stop offset=".9" stopColor="#e8303a" /></linearGradient></defs>
    {SPECKS.map(([x, y, r], i) => <circle key={i} cx={x} cy={y} r={r} fill={['#19c9e6', '#ff2e88', '#ffd400', '#a6e22e'][i % 4]} />)}<g transform="rotate(-4 210 140)"><path d="m64 40-9-30 25 15 18-22 17 24 27-10-9 33z" fill="none" stroke="#19c9e6" strokeWidth="8" strokeLinejoin="round" />
      {[['a', a, 84, 72, 'url(#lgA)', 226], ['b', b, 226, 150, 'url(#lgB)', 366]].map(([k, t, y, px, fill, w]) => <g key={k as string} style={{ fontSize: px as number }} className="tagfont" textAnchor="middle"><text x="216" y={(y as number) + 5} textLength={w as number} lengthAdjust="spacingAndGlyphs" stroke="#15141a" strokeWidth={(px as number) * 0.26} fill="#15141a" strokeLinejoin="round">{t}</text><text x="210" y={y as number} textLength={w as number} lengthAdjust="spacingAndGlyphs" stroke="#fff" strokeWidth={(px as number) * 0.13} fill="#fff" strokeLinejoin="round">{t}</text><text x="210" y={y as number} textLength={w as number} lengthAdjust="spacingAndGlyphs" fill={fill as string} stroke={fill as string} strokeWidth="3">{t}</text></g>)}
      <path d="M96 232v26M182 234v34M300 230v28M338 228v18" stroke="#e8303a" strokeWidth="5" strokeLinecap="round" /></g></svg>
  {!small && <><span className="ribbon">{SUBTITLE}</span><em>{TAGLINE}</em></>}</div>; };
