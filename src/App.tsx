import { Component, type ReactNode } from 'react';
import { useStore } from './store/game';
import { Creator, Load, Menu, NewGame, SettingsPage } from './ui/Screens';
import { Live, Toasts } from './ui/Live';
import { Btn } from './ui/bits';

/** Keeps one broken screen from taking the save with it. */
class Guard extends Component<{ children: ReactNode }, { e: Error | null }> {
  state = { e: null as Error | null }; static getDerivedStateFromError(e: Error) { return { e }; } componentDidCatch(e: Error) { console.error(e); }
  render() { return this.state.e ? <main className="crash"><h1>May sumabit sa kable</h1><p>Hindi maipakita ang screen na ito. Ligtas ang huling autosave mo.</p><p className="dim">{this.state.e.message}</p><Btn kind="gold" onClick={() => { useStore.setState({ game: null, screen: 'menu', panel: null, wheel: null }); this.setState({ e: null }); }}>Bumalik sa menu</Btn></main> : this.props.children; }
}
export function App() {
  const screen = useStore((s) => s.screen), has = useStore((s) => !!s.game), S = screen === 'live' && has ? Live : { menu: Menu, live: Menu, new: NewGame, load: Load, settings: SettingsPage, creator: Creator }[screen];
  return <Guard><S /><Toasts /></Guard>;
}
