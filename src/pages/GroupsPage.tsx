import { useGroupStandings } from '../hooks/useGroupStandings.js';
import { TeamFlag } from '../components/TeamFlag.js';

const GROUPS = ['A','B','C','D','E','F','G','H','I','J','K','L'];

function GroupTable({ group }: { group: string }) {
  const { standings, loading } = useGroupStandings(group);

  if (loading) return <div className="group-loading">…</div>;

  return (
    <div className="group-card">
      <div className="group-header">Grupo {group}</div>
      <table>
        <thead>
          <tr>
            <th className="col-team">Equipa</th>
            <th>J</th><th>V</th><th>E</th><th>D</th>
            <th>GM</th><th>GS</th><th>DG</th><th>Pts</th>
          </tr>
        </thead>
        <tbody>
          {standings.map((s, idx) => (
            <tr key={s.id} className={idx < 2 ? 'qualifies' : ''}>
              <td className="col-team">
                <div className="team-cell">
                  <TeamFlag className="flag" logoUrl={s.team?.logoUrl} name={s.team?.name} />
                  <span className="team-name">{s.team?.name ?? s.team_id}</span>
                </div>
              </td>
              <td>{s.played}</td>
              <td>{s.won}</td>
              <td>{s.drawn}</td>
              <td>{s.lost}</td>
              <td>{s.goalsFor}</td>
              <td>{s.goalsAgainst}</td>
              <td>{s.goalDifference}</td>
              <td className="pts">{s.points}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function GroupsPage() {
  return (
    <div className="page">
      <div className="groups-grid">
        {GROUPS.map((g) => (
          <GroupTable key={g} group={g} />
        ))}
      </div>
    </div>
  );
}
