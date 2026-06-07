import express from 'express';
import cors from 'cors';
import { env } from './config/env';
import componentRoutes from './routes/component.routes';

const app = express();

app.use(cors());
app.use(express.json());

app.use('/api', componentRoutes);

app.get('/health', (req, res) => {
  res.status(200).json({ status: 'ok' });
});

app.listen(env.PORT, () => {
  console.log(`Backend server running on http://localhost:${env.PORT}`);
});
