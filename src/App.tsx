import { useLayoutEffect, useRef, useState } from 'react';
import { HomePage } from './pages/HomePage.js';
import { MatchesPage } from './pages/MatchesPage.js';
import { GroupsPage } from './pages/GroupsPage.js';
import { TeamsPage } from './pages/TeamsPage.js';
import { PlayersPage } from './pages/PlayersPage.js';
import { AdminPage } from './pages/AdminPage.js';
import { useFabricAuth } from './hooks/useFabricAuth.js';
import './App.css';

type Tab = 'home' | 'matches' | 'groups' | 'teams' | 'players' | 'admin';

const TABS: { id: Tab; label: string }[] = [
  { id: 'home',    label: 'Início' },
  { id: 'matches', label: 'Jogos' },
  { id: 'groups',  label: 'Grupos' },
  { id: 'teams',   label: 'Equipas' },
  { id: 'players', label: 'Jogadores' },
  { id: 'admin',   label: 'Admin' },
];

function BgDecor() {
  return (
    <div className="bg-decor" aria-hidden="true">
      <span className="bg-blob b1" />
      <span className="bg-blob b2" />
      <span className="bg-blob b3" />
    </div>
  );
}

export default function App() {
  const [tab, setTab] = useState<Tab>('home');
  const { isAuthenticated, initializing, signIn } = useFabricAuth();
  const navRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const [indicator, setIndicator] = useState({ left: 0, width: 0 });
  const activeIndex = TABS.findIndex((t) => t.id === tab);

  useLayoutEffect(() => {
    const updateIndicator = () => {
      const btn = navRefs.current[activeIndex];
      if (btn) setIndicator({ left: btn.offsetLeft, width: btn.offsetWidth });
    };
    updateIndicator();
    window.addEventListener('resize', updateIndicator);
    return () => window.removeEventListener('resize', updateIndicator);
  }, [activeIndex]);

  if (initializing) {
    return (
      <>
        <BgDecor />
        <div className="state-msg">A autenticar…</div>
      </>
    );
  }

  if (!isAuthenticated) {
    return (
      <>
        <BgDecor />
        <div className="login-screen">
          <div className="logo">
            Mundial <span className="logo-year">2026</span>
          </div>
          <p>Inicia sessão com a tua conta Microsoft Fabric para ver os dados.</p>
          <button className="nav-btn active" onClick={() => signIn()}>
            Entrar com Fabric
          </button>
        </div>
      </>
    );
  }

  return (
    <>
      <BgDecor />
      <div className="app">
        <header className="app-header">
          <div className="header-inner">
            <div className="logo">
              Mundial <span className="logo-year">2026</span>
            </div>
            <nav className="app-nav">
              <span
                className="nav-indicator"
                style={{ left: `${indicator.left}px`, width: `${indicator.width}px` }}
              />
              {TABS.map((t, i) => (
                <button
                  key={t.id}
                  ref={(el) => { navRefs.current[i] = el; }}
                  className={tab === t.id ? 'nav-btn active' : 'nav-btn'}
                  onClick={() => setTab(t.id)}
                >
                  {t.label}
                </button>
              ))}
            </nav>
          </div>
        </header>

        <main className="app-main">
          {tab === 'home'    && <HomePage />}
          {tab === 'matches' && <MatchesPage />}
          {tab === 'groups'  && <GroupsPage />}
          {tab === 'teams'   && <TeamsPage />}
          {tab === 'players' && <PlayersPage />}
          {tab === 'admin'   && <AdminPage />}
        </main>
      </div>
    </>
  );
}
