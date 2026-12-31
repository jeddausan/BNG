import { useEffect, useState } from 'react';
import { Save, Square, Trash2, Play } from 'lucide-react';
import { useStore } from '../../store/game';
import { SLOTS, slotName, type SlotId } from '../../persistence/saves';
import { CAST } from '../../data/cast';
import { SCENES, THEMES, type SceneId } from '../../data/music';
import { preview } from '../audio';
import { Btn, Confirm, Empty, Face } from '../bits';

const MODE = { producer: 'Producer', housemate: 'Housemate', sandbox: 'Sandbox' };
export function Saves({ canSave }: { canSave?: boolean }) {
  const { saves, save, load, remove, refreshSaves } = useStore(); useEffect(() => { void refreshSaves(); }, [refreshSaves]); const list = SLOTS.filter((s) => canSave || saves.some((e) => e.slot === s));
  return <div className="saves">{list.map((slot: SlotId) => { const e = saves.find((x) => x.slot === slot); return <article key={slot} className={e ? '' : 'blank'}><header><b>{slotName(slot)}</b>{e && <small>{new Date(e.savedAt).toLocaleString('en-PH', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })}</small>}</header>
    {e ? <><p>{e.meta.title}</p><p className="dim">{MODE[e.meta.mode]} · {e.meta.phase === 'finished' ? `Big Winner: ${e.meta.winner}` : `Week ${e.meta.week}, Day ${e.meta.day} · ${e.meta.left} natitira`}</p><div className="faces">{e.meta.cast.map((id) => CAST.find((c) => c.id === id)).filter((c) => !!c).slice(0, 8).map((c) => <Face key={c!.id} h={c!} size={26} />)}</div></> : <p className="dim">Bakante</p>}
    <div className="btns">{e && <Btn kind="gold" icon={Play} onClick={() => void load(slot)}>I-load</Btn>}{canSave && slot !== 'auto' && (e ? <Confirm label="Patungan" sure="Papalitan?" icon={Save} onYes={() => void save(slot)} /> : <Btn icon={Save} onClick={() => void save(slot)}>I-save dito</Btn>)}{e && <Confirm label="Burahin" sure="Buburahin?" icon={Trash2} onYes={() => void remove(slot)} />}</div></article>; })}{!list.length && <Empty>Wala pang naka-save na season.</Empty>}</div>;
}

function Soundtrack() {
  const [on, setOn] = useState<SceneId | null>(null); useEffect(() => () => preview(null), []); const play = (id: SceneId) => { const n = on === id ? null : id; setOn(n); preview(n); };
  return <section><h4>Soundtrack</h4><p className="dim">Kusang nagbabago ang music ayon sa eksena. Pindutin para pakinggan ang bawat isa.</p><div className="tracks">{SCENES.map(([id, l]) => <button type="button" key={id} aria-pressed={on === id} onClick={() => play(id)}>{on === id ? <Square size={14} /> : <Play size={14} />}<span><b>{THEMES[id].name}</b><small>{l}</small></span></button>)}</div></section>;
}

export function SettingsForm() {
  const { settings: s, setSettings: set } = useStore(); const toggle = (k: 'bubbles' | 'status' | 'skipSleep' | 'pauseBig' | 'reduceMotion' | 'autosave', l: string, d: string) => <label className="toggle"><span><b>{l}</b><small>{d}</small></span><input type="checkbox" role="switch" checked={s[k]} onChange={(e) => set({ [k]: e.target.checked })} /></label>;
  return <div className="settings"><section><h4>Tunog</h4>{([['music', 'Music'], ['sfx', 'Sound effects'], ['voice', 'Boses ni Yah']] as const).map(([k, l]) => <label className="slide" key={k}><span>{l}</span><input type="range" min={0} max={100} value={Math.round(s[k] * 100)} onChange={(e) => set({ [k]: +e.target.value / 100 })} /><b>{Math.round(s[k] * 100)}</b></label>)}</section>
    <Soundtrack />
    <section><h4>Graphics</h4><div className="tabs" role="group" aria-label="Kalidad ng graphics">{([['low', 'Low'], ['medium', 'Medium'], ['high', 'High']] as const).map(([k, l]) => <button type="button" key={k} aria-pressed={s.quality === k} onClick={() => set({ quality: k })}>{l}</button>)}</div><p className="dim">Low kung mabagal ang device. Walang anino at mas magaan.</p></section>
    <section><h4>Laro</h4>{toggle('bubbles', 'Speech bubbles', 'Ipakita ang usapan sa ibabaw ng housemates')}{toggle('status', 'Status bubbles', 'Ipakita kung ano ang ginagawa ng bawat isa')}{toggle('skipSleep', 'Bilisan ang gabi', 'Mas mabilis ang oras kapag tulog ang lahat')}{toggle('pauseBig', 'Bumagal sa malaking eksena', 'Babalik sa 1x sa eviction at finale')}{toggle('autosave', 'Autosave', 'Mag-save kada 45 segundo at tuwing bagong araw')}{toggle('reduceMotion', 'Bawas galaw', 'Mas kalmadong camera at animation')}</section></div>;
}
