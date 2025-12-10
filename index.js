require('dotenv').config();
const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const todoRouter = require('./routers/todoRouter');

const app = express();
const PORT = process.env.PORT || 5000;
// Default to IPv4 localhost to avoid ::1/IPv6 refusal on some Windows setups
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/todo-app';

app.use(express.json());
// Avoid 304/etag cache issues during dev
app.disable('etag');
app.use((req, res, next) => {
  res.set('Cache-Control', 'no-store');
  next();
});
// Allow frontend (localhost or file://) to call the API
app.use(
  cors({
    origin: '*',
    methods: ['GET', 'POST', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type'],
  })
);

app.get('/health', (req, res) => {
  res.json({ status: 'ok' });
});

// Todo routes
app.use('/todos', todoRouter);

async function startServer() {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log('연결 성공');

    app.listen(PORT, () => {
      console.log(`Server listening on port ${PORT}`);
    });
  } catch (err) {
    console.error('MongoDB 연결 실패', err);
    process.exit(1);
  }
}

startServer();
