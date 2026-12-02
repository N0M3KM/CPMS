import { Link } from 'react-router-dom';
import { DataView } from './ScopedViews';

const columns = [
  ['notSubmitted', 'Not submitted'],
  ['submitted', 'Submitted'],
  ['reviewed', 'Reviewed'],
  ['overdue', 'Overdue'],
  ['closed', 'Closed'],
] as const;

type Counts = Record<typeof columns[number][0], number>;
type ProgressReport = {
  teams: { id: string; name: string; progress: Counts; total: number }[];
  totals: Counts & { total: number };
};

export function ProgressView() {
  return (
    <DataView<ProgressReport> path="/progress" failureMessage="Could not load progress.">
      {({ teams, totals }) => (
        <section className="card flow" aria-label="Progress report">
          {teams.length === 0 && <p>You have no assigned teams.</p>}
          <div className="progress-table-scroll" role="region" aria-label="Team progress table" tabIndex={0}>
            <table className="progress-table">
              <caption>Milestone progress by team</caption>
              <thead>
                <tr>
                  <th scope="col">Team</th>
                  {columns.map(([key, label]) => <th scope="col" key={key}>{label}</th>)}
                  <th scope="col">Total</th>
                </tr>
              </thead>
              <tbody>
                {teams.map(team => (
                  <tr key={team.id}>
                    <th scope="row"><Link to={`/teams/${team.id}`}>{team.name}</Link></th>
                    {columns.map(([key]) => <td key={key}>{team.progress[key]}</td>)}
                    <td>{team.total}</td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr>
                  <th scope="row">Totals</th>
                  {columns.map(([key]) => <td key={key}>{totals[key]}</td>)}
                  <td>{totals.total}</td>
                </tr>
              </tfoot>
            </table>
          </div>
        </section>
      )}
    </DataView>
  );
}
