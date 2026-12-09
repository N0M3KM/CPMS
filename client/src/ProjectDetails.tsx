import { useState, type FormEvent } from 'react';

export function ProjectDetails({ team, onSessionEnded }: {
  team: { id: string; projectName: string | null; projectDescription: string | null };
  onSessionEnded: () => void;
}) {
  const [name, setName] = useState(team.projectName ?? '');
  const [description, setDescription] = useState(team.projectDescription ?? '');
  const [pending, setPending] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState('');

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;
    setSaved(false);
    const projectName = name.trim();
    const projectDescription = description.trim();
    if (!projectName || !projectDescription) {
      setError('Enter a project name and description.');
      return;
    }

    setError('');
    setPending(true);
    try {
      const response = await fetch('/api/teams/' + encodeURIComponent(team.id) + '/project', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ projectName, projectDescription }),
      });
      if (response.status === 401) {
        onSessionEnded();
      } else if (response.ok) {
        setName(projectName);
        setDescription(projectDescription);
        setSaved(true);
      } else if (response.status === 404) {
        setError('This team is unavailable.');
      } else {
        setError('Could not save project details. Check your inputs and try again.');
      }
    } catch {
      setError('Could not save project details. Try again.');
    } finally {
      setPending(false);
    }
  }

  return (
    <section className="card flow" aria-labelledby="project-details">
      <h3 id="project-details">Project details</h3>
      <form className="flow" onSubmit={submit}>
        <label htmlFor="project-name">Project Name</label>
        <input id="project-name" value={name} required maxLength={100} disabled={pending}
          onChange={event => { setName(event.target.value); setSaved(false); }} />
        <label htmlFor="project-description">Project Description</label>
        <textarea id="project-description" value={description} required maxLength={1000} rows={4} disabled={pending}
          onChange={event => { setDescription(event.target.value); setSaved(false); }} />
        {error && <p role="alert" className="error">{error}</p>}
        {saved && <p role="status">Project details saved.</p>}
        <button type="submit" disabled={pending}>{pending ? 'Saving…' : 'Save project details'}</button>
      </form>
    </section>
  );
}
