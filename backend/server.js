import 'dotenv/config';
import e from 'express';
import connectDb from './config/connection.js';
import router from './routes/index.js';
import { corsMiddleware } from './utils/cors.js';

const app = e();
const PORT = process.env.PORT || 3000;

app.use(corsMiddleware);
app.use(e.urlencoded({ extended: true }));
app.use(e.json());

// Express 5 leaves req.body undefined when no JSON is sent, so routes would crash on destructuring
app.use((req, res, next) => {
  if (!req.body) {
    req.body = {};
  }
  next();
});

app.use(router);

async function startServer() {
  await connectDb();
  app.listen(PORT, () => { console.log('Server running at localhost:', PORT) });
}

startServer();
