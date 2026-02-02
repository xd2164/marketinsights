import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import evidenceRoutes from './routes/evidence.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
import knowledgeGraphRoutes from './routes/knowledge-graph.js';
import synthesisRoutes from './routes/synthesis.js';
import artificialAnalysisRoutes from './routes/artificial-analysis.js';
import wwcRoutes from './routes/wwc.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Static: serve HTML and assets from public/
app.use(express.static(path.join(__dirname, '..', 'public')));

// Routes
app.use('/api/evidence', evidenceRoutes);
app.use('/api/knowledge-graph', knowledgeGraphRoutes);
app.use('/api/synthesis', synthesisRoutes);
app.use('/api/artificial-analysis', artificialAnalysisRoutes);
app.use('/api/wwc', wwcRoutes);

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Root
app.get('/', (req, res) => {
  res.json({
    name: 'Evidence Ladder API',
    version: '1.0.0',
    endpoints: {
      evidence: '/api/evidence',
      knowledgeGraph: '/api/knowledge-graph',
      synthesis: '/api/synthesis',
      wwc: '/api/wwc'
    }
  });
});

app.listen(PORT, () => {
  console.log(`🚀 Evidence Ladder API running on http://localhost:${PORT}`);
});
