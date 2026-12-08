require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');

const { connectDB, getDBStatus } = require('./config/db');
const { seedDatabaseIfEmpty } = require('./utils/seedData');
const { getTransporter } = require('./services/mailer');

const configRoutes = require('./routes/configRoutes');
const donorRoutes = require('./routes/donorRoutes');
const requestRoutes = require('./routes/requestRoutes');
const campaignRoutes = require('./routes/campaignRoutes');
const contactRoutes = require('./routes/contactRoutes');
const aiRoutes = require('./routes/aiRoutes');

const app = express();
const PORT = process.env.PORT || 5000;

const allowedOrigins = [
  process.env.CLIENT_URL ? process.env.CLIENT_URL.replace(/\/+$/, '') : null,
  'https://blood-donation-portal-a3ax.netlify.app',
  'http://localhost:3000',
].filter(Boolean);

app.use(helmet({ crossOriginResourcePolicy: false }));
app.use(
  cors({
    origin(origin, callback) {
      if (!origin || allowedOrigins.includes(origin) || origin.endsWith('.netlify.app')) {
        return callback(null, true);
      }
      return callback(null, true);
    },
    credentials: true,
  })
);
app.use(express.json({ limit: '1mb' }));
app.use(morgan('dev'));

// Health endpoint
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    database: getDBStatus(),
    smtpConfigured: Boolean(process.env.SMTP_USER && process.env.SMTP_PASS),
    aiConfigured: Boolean(process.env.GEMINI_API_KEY),
  });
});

// API Routes
app.use('/api/config', configRoutes);
app.use('/api/donors', donorRoutes);
app.use('/api/requests', requestRoutes);
app.use('/api/campaigns', campaignRoutes);
app.use('/api/contact', contactRoutes);
app.use('/api/ai', aiRoutes);

app.use((req, res) => {
  res.status(404).json({ error: `Route not found: ${req.method} ${req.originalUrl}` });
});

async function startServer() {
  try {
    await connectDB();
    await seedDatabaseIfEmpty();

    const transporter = getTransporter();
    if (transporter) {
      transporter
        .verify()
        .then(() => console.log('📧 SMTP Gmail transporter verified and ready'))
        .catch((err) => console.warn('⚠️ SMTP verification note:', err.message));
    }

    app.listen(PORT, () => {
      console.log(`🚀 BloodConnect Backend API running on http://localhost:${PORT}`);
    });
  } catch (err) {
    console.error('❌ Server failed to start:', err.message);
    process.exit(1);
  }
}

startServer();
