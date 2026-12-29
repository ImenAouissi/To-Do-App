import 'dotenv/config';
import express from 'express';
import pg from 'pg';

const db = new pg.Pool({ connectionString: process.env.DATABASE_URL });
const app = express();
app.use(express.json());

app.get('/api/health', async (req, res) => {
  await db.query('SELECT 1');
  res.json({ ok: true });
});
app.get('/api/todos', async (req, res) => {
  const { rows } = await db.query('SELECT * FROM todos ORDER BY id DESC');
  res.json(rows);
});
app.post('/api/todos', async (req, res) => {
  const title = String(req.body?.title ?? '').trim();
  if (!title || title.length > 200) return res.status(400).json({ error: 'Titre de 1 à 200 caractères requis' });
  const { rows } = await db.query('INSERT INTO todos (title) VALUES ($1) RETURNING *', [title]);
  res.status(201).json(rows[0]);
});
app.patch('/api/todos/:id', async (req, res) => {
  const { rows } = await db.query('UPDATE todos SET done = NOT done WHERE id = $1 RETURNING *', [Number(req.params.id) || 0]);
  rows[0] ? res.json(rows[0]) : res.sendStatus(404);
});
app.delete('/api/todos/:id', async (req, res) => {
  await db.query('DELETE FROM todos WHERE id = $1', [Number(req.params.id) || 0]);
  res.sendStatus(204);
});

await db.query(`CREATE TABLE IF NOT EXISTS todos (
  id SERIAL PRIMARY KEY,
  title VARCHAR(200) NOT NULL,
  done BOOLEAN NOT NULL DEFAULT false
)`);
const port = process.env.PORT || 3000;
app.listen(port, () => console.log(`API sur le port ${port}`));
