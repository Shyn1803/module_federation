import express from 'express';
import cors from 'cors';
import { initDatabase } from '../../db';
import authRoutes from './routes/auth';

const app = express();
const PORT = 4004;

app.use(cors());
app.use(express.json());
app.use(authRoutes);

app.get('/health', (_req, res) => {
  res.json({ service: 'auth-pbc', status: 'ok' });
});

export async function startAuthService() {
  await initDatabase();
  app.listen(PORT, () => {
    console.log(`[Auth API] Running on http://localhost:${PORT}`);
  });
}

if (require.main === module) {
  startAuthService();
}

export { app };
