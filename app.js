const express = require('express');
const session = require('express-session');
const flash = require('connect-flash');
const path = require('path');
require('dotenv').config();

const db = require('./config/database');
const authRoutes = require('./routes/auth');
const inventoryRoutes = require('./routes/inventory');

const app = express();
const PORT = process.env.PORT || 3000;

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

app.use(express.static(path.join(__dirname, 'public')));
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

app.use(session({
  secret: process.env.SESSION_SECRET || 'inventory-secret-key-2024',
  resave: false,
  saveUninitialized: false,
  cookie: { maxAge: 24 * 60 * 60 * 1000 }
}));

app.use(flash());

app.use((req, res, next) => {
  res.locals.user = req.session.user || null;
  res.locals.success = req.flash('success');
  res.locals.error = req.flash('error');
  next();
});

app.get('/', (req, res) => {
  if (req.session.user) {
    return res.redirect('/dashboard');
  }
  res.redirect('/auth/login');
});

app.get('/health', (req, res) => {
  res.json({ status: 'healthy', uptime: process.uptime(), timestamp: new Date().toISOString() });
});

app.get('/metrics', (req, res) => {
  const memUsage = process.memoryUsage();
  res.set('Content-Type', 'text/plain');
  res.send([
    `# HELP app_uptime_seconds Application uptime in seconds`,
    `# TYPE app_uptime_seconds gauge`,
    `app_uptime_seconds ${Math.floor(process.uptime())}`,
    `# HELP app_memory_heap_used_bytes Heap memory used`,
    `# TYPE app_memory_heap_used_bytes gauge`,
    `app_memory_heap_used_bytes ${memUsage.heapUsed}`,
    `# HELP app_memory_rss_bytes RSS memory`,
    `# TYPE app_memory_rss_bytes gauge`,
    `app_memory_rss_bytes ${memUsage.rss}`,
  ].join('\n') + '\n');
});

app.use('/auth', authRoutes);
app.use('/', inventoryRoutes);

app.use((req, res) => {
  res.status(404).render('404');
});

db.initializeDatabase().then(() => {
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Inventory Management System running on port ${PORT}`);
  });
}).catch(err => {
  console.error('Failed to initialize database:', err);
  process.exit(1);
});
