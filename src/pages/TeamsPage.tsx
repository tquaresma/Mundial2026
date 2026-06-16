import { useState } from 'react';
import { useTeams } from '../hooks/useTeams.js';
import { TeamFlag } from '../components/TeamFlag.js';

const GROUPS = ['all','A','B','C','D','E','F','G','H','I','J','K','L'];

export function TeamsPage() {
  const [group, setGroup] = useState('all');
  const { teams, loading, error } = useTeams(group !== 'all' ? group : undefined);

  return (
    <div className="page">
      <div className="filter-bar">
        {GROUPS.map((g) => (
          <button
            key={g}
            className={group === g ? 'filter-btn active' : 'filter-btn'}
            onClick={() => setGroup(g)}
          >
            {g === 'all' ? 'Todos' : `Grupo ${g}`}
          </button>
        ))}
      </div>

      {loading && <div className="state-msg">A carregar equipas…</div>}
      {error && <div className="state-msg error">Erro: {error}</div>}

      <div className="teams-grid">
        {teams.map((t) => (
          <div key={t.id} className="team-card">
            <TeamFlag className="team-flag" logoUrl={t.logoUrl} name={t.name} />
            <div className="team-name">{t.name}</div>
            <div className="team-meta">
              <span className="team-code">{t.fifaCode}</span>
              <span className="team-group">Grupo {t.group}</span>
            </div>
            <div className="team-conf">{t.confederation}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
