import express from 'express';
import 'dotenv/config';
import cookieParser from 'cookie-parser';
import cors from 'cors'
import path from 'path'
// use defined
import connectDB from './DB/connectDB.js';
import { debugLog,debugError } from './utils/logger.js';
import authRoute from './routes/authRoute.js';
import eventRoute from './routes/eventRoute.js'
import providerRoute from './routes/provider_route.js';
import registerRoute from './routes/register_route.js';
import attendanceRoute from './routes/attendance_route.js'
import docsRoute from './routes/docsRoute.js';

// dotenv configured via 'dotenv/config' import above

const app = express();
const parseAllowedOrigins = (value = "") => {
  const raw = value.trim();
  if (!raw) return [];

  try {
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      return parsed.map((origin) => String(origin).trim()).filter(Boolean);
    }
  } catch {
    // fall back to comma-separated format
  }

  return raw
    .split(",")
    .map((origin) => origin.trim().replace(/^['"]|['"]$/g, ""))
    .filter(Boolean);
};

const allowedOrigins = parseAllowedOrigins(process.env.ORIGINS || "");

app.use(express.urlencoded({
    extended : true
}))
app.use(express.json());
app.use(cookieParser());
app.set("trust proxy", 1);
app.use(
  cors({
    origin: function (origin, callback) {
      // allow requests with no origin (like Postman, mobile apps)
      if (!origin) return callback(null, true);

      if (allowedOrigins.includes(origin)) {
        callback(null, true);
      } else {
        callback(new Error("Not allowed by CORS"));
      }
    },
    credentials: true
  })
);

// routes -------------------------------
app.use("/", docsRoute);
app.use("/api/admin",authRoute);
app.use("/api/event",eventRoute);
app.use("/api/provider",providerRoute);
app.use("/api/participant",registerRoute);
app.use("/api/event",attendanceRoute);

// testing route for testing
app.get('/api/testing', async (req, res) => {
  try {
    debugLog('Received request to /api/testing');
    // Call the test function from .js
    res.status(200).json({ message: 'Test successfully' });
    debugLog('Test sent successfully');
  } catch (error) {
    debugError('Error in /api/testing:', error);
    res.status(500).json({ error: 'Failed to send test ' });
  }
});
app.use('/api/*', async (req, res) => {res.status(404).json({ error: 'API endpoint not found' });});
const PORT = process.env.PORT;

const __dirname = path.resolve();
if(process.env.APP_ON === 'production'){
    app.use(express.static(path.join(__dirname,'/utils')));
}



app.listen(PORT,() => {
  debugLog('logger working')
  debugError('error logger working')
  connectDB();
  debugLog('port is live : ',PORT);
})
