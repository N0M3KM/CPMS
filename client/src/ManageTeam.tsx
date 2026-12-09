import { useState, type FormEvent } from 'react';

type Member = { id: string; name: string };

export function ManageTeam({ team, onChanged, onSessionEnded }: {
  team: { id: string; name: string; members: Member[] };
  onChanged: () => void;
  onSessionEnded: () => void;
}) {
  const path = '/api/teams/' + encodeURIComponent(team.id);
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState('');
  const [results, setResults] = useState<Member[] | null>(null);
  const [confirming, setConfirming] = useState<Member | null>(null);

  async function run(url: string, options: RequestInit, onSuccess: (response: Response) => void | Promise<void>) {
    if (pending) return;
    setPending(true);
    setMessage('');
    try {
      const response = await fetch(url, options);
      if (response.status === 401) {
        onSessionEnded();
      } else if (response.ok) {
        await onSuccess(response);
      } else {
        const data = await response.json();
        setMessage(data.error?.message ?? 'Could not manage the team. Try again.');
      }
    } catch {
      setMessage('Could not manage the team. Try again.');
    } finally {
      setPending(false);
    }
  }

  function save(url: string, method: string, body?: object) {
    return run(url, {
      method,
      headers: body && { 'Content-Type': 'application/json' },
      body: body && JSON.stringify(body),
    }, onChanged);
  }

  function rename(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const name = String(new FormData(event.currentTarget).get('teamName') ?? '').trim();
    if (!name) {
      setMessage('Enter a team name.');
      return;
    }
    void save(path, 'PATCH', { name });
  }

  function search(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const q = String(new FormData(event.currentTarget).get('studentSearch') ?? '').trim();
    setResults(null);
    if (!q) {
      setMessage('Enter a student name or exact email.');
      return;
    }
    void run(path + '/member-candidates?' + new URLSearchParams({ q }), {}, async response => {
      const data: { students: Member[] } = await response.json();
      setResults(data.students);
    });
  }

  return (
    <section className="flow" aria-labelledby="manage-team">
      <h4 id="manage-team">Manage team</h4>
      <form className="flow" onSubmit={rename}>
        <label htmlFor="team-name-input">Team name</label>
        <input id="team-name-input" name="teamName" defaultValue={team.name} required maxLength={100} disabled={pending} />
        <button type="submit" disabled={pending}>Save team name</button>
      </form>
      <div>
        <h4>Members</h4>
        {team.members.length === 0 ? <p>No members yet.</p> : (
          <ul className="member-list">
            {team.members.map(member => (
              <li key={member.id}>
                <span>{member.name}</span>{' '}
                <button className="button-secondary" type="button" aria-label={'Remove ' + member.name}
                  disabled={pending} onClick={() => setConfirming(member)}>Remove</button>
              </li>
            ))}
          </ul>
        )}
      </div>
      {confirming && <div className="flow" role="group" aria-label="Confirm member removal">
        <p>Remove {confirming.name} from this team? They will lose access to team work.</p>
        <button type="button" disabled={pending}
          onClick={() => void save(path + '/members/' + encodeURIComponent(confirming.id), 'DELETE')}>Confirm removal</button>
        <button className="button-secondary" type="button" disabled={pending}
          onClick={() => setConfirming(null)}>Cancel</button>
      </div>}
      <form className="flow" onSubmit={search}>
        <label htmlFor="student-search">Find an unassigned student</label>
        <input id="student-search" name="studentSearch" placeholder="Name or exact email" required maxLength={254} disabled={pending} />
        <button type="submit" disabled={pending}>Find students</button>
      </form>
      {results && (results.length === 0 ? <p role="status">No unassigned students found.</p> : (
        <ul className="member-list" aria-label="Unassigned students">
          {results.map(student => (
            <li key={student.id}>
              <span>{student.name}</span>{' '}
              <button type="button" className="button-secondary" aria-label={'Add ' + student.name}
                disabled={pending} onClick={() => void save(path + '/members', 'POST', { studentId: student.id })}>Add</button>
            </li>
          ))}
        </ul>
      ))}
      {message && <p className="error" role="alert">{message}</p>}
    </section>
  );
}
