# Setup Guide

## Prerequisites

- **Node.js** 18+ and npm
- **Neo4j** (optional, for knowledge graph) - Download from [neo4j.com](https://neo4j.com/download/)
- A code editor (VS Code recommended)

## Installation Steps

### 1. Install Dependencies

```bash
npm install
```

### 2. Environment Configuration

Copy the example environment file:

```bash
cp env.example .env
```

Edit `.env` and configure:
- Server port (default: 3000)
- Neo4j connection details (if using Neo4j)
- API keys for AI services (if using agentic synthesis)

### 3. Start Development Server

Run both backend and frontend in development mode:

```bash
npm run dev
```

This will:
- Start the Express API server on `http://localhost:3000`
- Start the Vite dev server on `http://localhost:5173`

Or run them separately:

```bash
# Backend only
npm run dev:server

# Frontend only (in another terminal)
npm run dev:client
```

### 4. Access the Application

Open your browser to:
- Frontend: `http://localhost:5173`
- API: `http://localhost:3000`

## Database Setup (Optional)

### Neo4j Setup

1. Download and install Neo4j Desktop or Neo4j Community Edition
2. Create a new database
3. Update `.env` with your Neo4j credentials:
   ```
   NEO4J_URI=bolt://localhost:7687
   NEO4J_USER=neo4j
   NEO4J_PASSWORD=your-password
   ```
4. Run the schema queries from `knowledge-graph/schema/interventions.cypher`

### Alternative: In-Memory Storage

The current implementation uses in-memory storage by default, which is fine for development and testing. Data will be lost on server restart.

## Project Structure Overview

```
evidence-ladder/
├── server/              # Backend API
│   ├── index.js        # Express server entry
│   ├── routes/         # API route handlers
│   ├── services/       # Business logic
│   └── models/         # Data models
├── client/              # Frontend application
│   ├── src/
│   │   ├── app.js      # Main app logic
│   │   ├── components/ # UI components
│   │   ├── services/   # API clients
│   │   └── styles/     # CSS styles
│   └── index.html      # HTML entry point
├── knowledge-graph/     # Graph database schemas/queries
├── docs/                # Documentation
└── package.json         # Dependencies and scripts
```

## Testing the API

### Health Check

```bash
curl http://localhost:3000/health
```

### Create Evidence

```bash
curl -X POST http://localhost:3000/api/evidence \
  -H "Content-Type: application/json" \
  -d '{
    "title": "AI Tutoring Impact Study",
    "type": "experimental",
    "maturity": "mature",
    "intervention": {
      "name": "AI-Powered Tutoring System"
    },
    "description": "RCT showing positive learning outcomes"
  }'
```

### Get Evidence

```bash
curl http://localhost:3000/api/evidence
```

## Next Steps

1. **Add Sample Data**: Create evidence items through the API or UI
2. **Explore Knowledge Graph**: Set up Neo4j and create interventions
3. **Configure AI Services**: Add API keys for synthesis features
4. **Customize**: Modify components and services for your needs

## Troubleshooting

### Port Already in Use

If port 3000 or 5173 is already in use:
- Change `PORT` in `.env` for the backend
- Change `server.port` in `vite.config.js` for the frontend

### CORS Issues

The server is configured with CORS enabled. If you encounter issues, check:
- The API base URL in `client/src/services/api.js`
- The proxy configuration in `vite.config.js`

### Module Import Errors

Ensure you're using Node.js 18+ with ES modules support. The project uses `"type": "module"` in `package.json`.

## Production Deployment

For production:

1. Build the frontend:
   ```bash
   npm run build
   ```

2. Set `NODE_ENV=production` in `.env`

3. Use a process manager like PM2:
   ```bash
   pm2 start server/index.js
   ```

4. Serve the built frontend from `dist/` directory
