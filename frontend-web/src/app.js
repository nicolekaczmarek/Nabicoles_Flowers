require('dotenv').config();

const express = require('express');
const path = require('path');
const session = require('express-session');
const { createClient } = require('redis');
const RedisStore = require('connect-redis').default;
const pagesRouter = require('./routes/pages');
const actionsRouter = require('./routes/actions');

const app = express();
const port = Number(process.env.PORT || 8080);

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, '..', 'views'));

app.use(express.urlencoded({ extended: true, limit: '2mb' }));
app.use(express.json({ limit: '2mb' }));
app.use(express.static(path.join(__dirname, '..', 'public')));

const redisClient = createClient({
  url: process.env.REDIS_URL || 'redis://redis:6379'
});
redisClient.connect().catch(console.error);

app.use(session({
  store: new RedisStore({ client: redisClient }),
  secret: process.env.SESSION_SECRET || 'nabicoles-secret-2026',
  resave: false,
  saveUninitialized: false,
  cookie: { maxAge: 7 * 24 * 60 * 60 * 1000 }
}));

app.get('/health', (_req, res) => {
  res.status(200).json({ status: 'ok', service: 'frontend-web' });
});

app.use('/', pagesRouter);
app.use('/', actionsRouter);

app.use((_req, res) => {
  const content = require('./data/content');
  res.status(404).render('error', {
    title: '404',
    message: 'Seite nicht gefunden.',
    page: 'error',
    navItems: content.navItems.de,
    langSwitch: 'en',
    lang: 'de'
  });
});

app.use((err, _req, res, _next) => {
  const content = require('./data/content');
  console.error(err);
  res.status(500).render('error', {
    title: 'Fehler',
    message: err.message || 'Unerwarteter Fehler.',
    page: 'error',
    navItems: content.navItems.de,
    langSwitch: 'en',
    lang: 'de'
  });
});

if (require.main === module) {
  app.listen(port, () => console.log(`frontend-web listening on http://localhost:${port}`));
}

module.exports = app;