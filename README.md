# Evidence Ladder: Learning-Centered Predictive Evidence Infrastructure

A learning-centered, predictive evidence infrastructure designed to catalyze faster, more open research cycles in education—particularly around AI impacts—through AI-enabled methods. This system moves beyond retrospective proof toward continuous learning, adaptation, and prediction.

## Vision

The goal is to enable teams to understand not only whether interventions work, but **when, for whom, and under what conditions** they are likely to succeed next. Acceleration comes from compressing the timeline between research questions, evidence generation, interpretation, and action to rapid experimentation cycles.

## Core Principles

### From Retrospective Proof to Learning-Oriented Evidence

Moving beyond traditional evidence models (like What Works Clearinghouse) that focus on average effects under controlled conditions. This system emphasizes:
- **Contextual variation** - understanding how learning impact varies across classrooms, schools, and student populations
- **Implementation dynamics** - how learning unfolds over time
- **Forward-looking decisions** - supporting adaptation, scaling, and investment decisions

### Reframing the Core Question

Instead of asking "Does it work?", we ask:
- **When** does it work?
- **For whom** does it work?
- **Under what conditions** does it work?

### Evidence Ladder Methodology

The system uses an evidence ladder that relates different types of evidence based on their role in inference:
- **Causal attribution** - experimental studies, quasi-experimental findings
- **Generalizability** - implementation data, market context
- **Implementation insight** - qualitative insights, usage traces

Each evidence type contributes complementary value at different stages of design, scaling, and investment.

## System Architecture

### 1. Dynamic Evidence Visualization & Analytics

Interactive, time-aware interface showing:
- Where evidence is strong but context-bound
- Where signals are emerging but uncertain
- How confidence shifts as new research, field data, and market signals arrive
- Interventions positioned by learning impact and evidence maturity
- Variance visualization (spread rather than collapse)

### 2. Agentic Synthesis Tools

AI-supported deep-research agents that:
- Continuously synthesize across peer-reviewed literature
- Integrate implementation data and market context
- Support sense-making and hypothesis generation
- Help understand why learning impacts differ across contexts
- Enable faster iteration while maintaining interpretability

### 3. Shared Knowledge Graph

Centralized, reproducible knowledge graph linking:
- Interventions
- Contexts (classrooms, schools, systems)
- Outcomes (learning impact, equity implications)
- Implementation conditions
- Study characteristics
- Market attributes (deployment scale, integration dependencies, cost structures)

### 4. Causal Inflection Point Tracking

System organized around tracking when changes in:
- Technology
- Practice
- Policy
- Market conditions

...materially alter learning outcomes or equity implications.

## Project Structure

```
evidence-ladder/
├── server/                 # Backend API and services
│   ├── index.js           # Express server
│   ├── routes/            # API routes
│   ├── models/            # Data models and schemas
│   ├── services/          # Business logic
│   │   ├── knowledge-graph.js
│   │   ├── evidence-ladder.js
│   │   └── agentic-synthesis.js
│   └── config/            # Configuration files
├── client/                 # Frontend application
│   ├── src/
│   │   ├── components/    # React/Vue components
│   │   ├── views/         # Page views
│   │   ├── services/      # API clients
│   │   └── utils/         # Utilities
│   └── public/
├── knowledge-graph/        # Knowledge graph schemas and queries
│   ├── schema/            # Graph schema definitions
│   └── queries/           # Cypher query templates
└── docs/                  # Documentation
```

## Getting Started

### Prerequisites

- Node.js 18+
- Neo4j database (for knowledge graph) or compatible graph database
- npm or yarn

### Installation

```bash
npm install
```

### Environment Setup

Create a `.env` file:

```env
PORT=3000
NEO4J_URI=bolt://localhost:7687
NEO4J_USER=neo4j
NEO4J_PASSWORD=your-password
```

### Running the Application

Development mode (runs both server and client):
```bash
npm run dev
```

Server only:
```bash
npm run dev:server
```

Client only:
```bash
npm run dev:client
```

## Key Features

- **Evidence Ladder Visualization** - Interactive visualization of evidence across different types and maturity levels
- **Knowledge Graph** - Structured representation of interventions, contexts, outcomes, and relationships
- **Predictive Analytics** - Tools to reason about where interventions are likely to succeed
- **Agentic Synthesis** - AI-powered synthesis of research, implementation data, and market context
- **Time-Aware Evidence** - Tracking how evidence and confidence evolve over time
- **Context-Aware Reasoning** - Understanding variation across classrooms, schools, and systems

## Evidence Types

1. **Experimental Studies** - Randomized controlled trials
2. **Quasi-Experimental Studies** - Natural experiments, regression discontinuity
3. **Implementation Data** - Field deployment data, usage patterns
4. **Qualitative Insights** - Case studies, interviews, observations
5. **Market Context** - Adoption trends, vendor activity, pricing models

## License

MIT
