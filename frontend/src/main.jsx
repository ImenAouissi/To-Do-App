import { createRoot } from 'react-dom/client';
import { useEffect, useState } from 'react';
import './style.css';

async function api(path = '', method = 'GET', body) {
  const res = await fetch('/api/todos' + path, {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: body && JSON.stringify(body),
  });
  if (!res.ok) throw new Error();
  return res.status === 204 ? null : res.json();
}

function App() {
  const [todos, setTodos] = useState([]);
  const [title, setTitle] = useState('');
  const [filter, setFilter] = useState('Toutes');
  const [error, setError] = useState('');

  const run = async (action) => {
    try {
      setError('');
      await action();
      setTodos(await api());
    } catch {
      setError('Action impossible. Vérifiez que l’API et la base sont démarrées.');
    }
  };
  useEffect(() => { run(async () => {}); }, []);

  const add = (e) => {
    e.preventDefault();
    if (title.trim()) run(async () => { await api('', 'POST', { title }); setTitle(''); });
  };
  const left = todos.filter((t) => !t.done).length;
  const progress = todos.length ? (100 * (todos.length - left)) / todos.length : 0;
  const visible = todos.filter((t) => filter === 'Toutes' || (filter === 'Faites') === t.done);

  return (
    <main>
      <header>
        <strong>{left}</strong>
        <h1>{left > 1 ? 'choses à faire' : 'chose à faire'}</h1>
      </header>
      <progress value={progress} max="100" aria-label="Progression" />
      <form onSubmit={add}>
        <input value={title} onChange={(e) => setTitle(e.target.value)} maxLength={200}
          placeholder="Quelle est la prochaine ?" aria-label="Nouvelle tâche" />
        <button>Ajouter</button>
      </form>
      <nav>
        {['Toutes', 'À faire', 'Faites'].map((f) => (
          <button key={f} aria-pressed={filter === f} onClick={() => setFilter(f)}>{f}</button>
        ))}
      </nav>
      {error && <p role="alert">{error}</p>}
      <ul>
        {visible.map((t) => (
          <li key={t.id} className={t.done ? 'done' : ''}>
            <label>
              <input type="checkbox" checked={t.done} onChange={() => run(() => api('/' + t.id, 'PATCH'))} />
              <span>{t.title}</span>
            </label>
            <button onClick={() => run(() => api('/' + t.id, 'DELETE'))} aria-label={'Supprimer ' + t.title}>✕</button>
          </li>
        ))}
      </ul>
      {!visible.length && <p>Rien ici. Ajoutez une tâche ou changez de filtre.</p>}
    </main>
  );
}
createRoot(document.getElementById('root')).render(<App />);
