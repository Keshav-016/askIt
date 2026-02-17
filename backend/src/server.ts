import Express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import routes from './routes/route';

dotenv.config();

const PORT = process.env.PORT || 3000;
const app = Express();

app.use(cors());
app.use(Express.json());

app.use('/api', routes);

app.get('/health', (_req, res) => {
  res.send('OK');
});
app.listen(PORT, () => {
  console.log('Server is running on http://localhost:3000');
});
