# ER Command Center - Manager View

A comprehensive web application for managing Engineering Engagements (ERs) with real-time resource intelligence, risk visualization, and team capacity planning.

## Features

### Manager Command Center (Module D)
- **Dashboard Grid**: Complete ER portfolio overview with drag-and-drop priority ordering
- **Risk Flags**: Automatic detection of:
  - Zombie Projects (In Flight + Critical health)
  - Process Violations (Missing documentation)
  - Stalled Work (Past end date)
- **Search & Filter**: Quick search across ERs by title, account, or ID

### Resource Intelligence (Module C)
- **Resource Heatmap**: Visual capacity planning showing team workload across weeks
- **Productivity Metrics**: Real-time dashboard showing:
  - Pipeline health (In Flight ERs)
  - At-risk projects count
  - Completed projects
  - Total opportunity value
- **Capacity Indicators**:
  - Green: < 80% capacity
  - Yellow: 80-100% capacity
  - Red: > 100% capacity (overloaded)

### Staffing Workflow (Module D.2)
- **Staffing Drawer**: Side-by-side resource assignment
- **Smart Assignment**: Click-to-assign team members with real-time capacity updates
- **Recommended Resources**: Sorted by availability and current workload

## Tech Stack

- **React 18** - UI framework
- **Vite** - Build tool and dev server
- **Tailwind CSS** - Utility-first CSS framework
- **Lucide React** - Icon library
- **Papa Parse** - CSV parsing

## Getting Started

### Installation

If you're in a corporate environment, you may need to run `gcert` first to authenticate with the npm registry:

```bash
gcert
npm install
```

Otherwise, simply run:

```bash
npm install
```

### Development

```bash
npm run dev
```

The application will open at `http://localhost:3000`

### Build for Production

```bash
npm run build
```

### Preview Production Build

```bash
npm run preview
```

## Deployment to Cloud Run

### Option 1: Deploy with Cloud Build (Recommended)

This method builds everything in the cloud, so you don't need Docker installed locally:

```bash
# Make sure you're authenticated
gcloud auth login

# Set your project
gcloud config set project YOUR_PROJECT_ID

# Enable required APIs (first time only)
gcloud services enable cloudbuild.googleapis.com run.googleapis.com containerregistry.googleapis.com

# Deploy
./deploy-cloud-build.sh
```

### Option 2: Deploy with Local Docker

If you have Docker installed locally:

```bash
# Make sure Docker is running
docker --version

# Deploy
./deploy.sh
```

### Manual Deployment

You can also deploy manually:

```bash
# Build and submit to Cloud Build
gcloud builds submit --config cloudbuild.yaml

# Or build locally and push
docker build -t gcr.io/YOUR_PROJECT_ID/er-command-center .
docker push gcr.io/YOUR_PROJECT_ID/er-command-center
gcloud run deploy er-command-center \
  --image gcr.io/YOUR_PROJECT_ID/er-command-center \
  --platform managed \
  --region us-central1 \
  --allow-unauthenticated
```

After deployment, you'll receive a URL like: `https://er-command-center-xxxxx-uc.a.run.app`

## Data Schema

The application follows a dual-layer data architecture:

1. **Source of Truth (CSV)**: Read-only sales data from CRM
   - ER ID, Opportunity, Account, Dates, Amount, Workload

2. **Enrichment Database (App State)**: Read/write operational data
   - Status, Health, Assignments, Documents, AI Analysis

## Project Structure

```
fsa-tool/
├── src/
│   ├── App.jsx              # Main application component
│   ├── main.jsx             # React entry point
│   ├── index.css            # Global styles
│   ├── types.js             # TypeScript-style type definitions
│   └── utils/
│       ├── csvParser.js     # CSV data loading and parsing
│       └── metrics.js       # Business logic and calculations
├── sample_data/             # Sample CSV data
├── package.json
├── vite.config.js
├── tailwind.config.js
└── README.md
```

## Key Features Implementation

### Stage Gates (Module B)
The system enforces a strict lifecycle with validation requirements for each stage transition:
- **Assigned** → **Accepted**: Qualification checklist required
- **Accepted** → **In Flight**: Scoping document required
- **In Flight** → **Completed**: Code repo + handover doc required

### Health Tracking (Module A.2)
- Traffic light indicators (Green/Yellow/Red)
- Risk categorization (Legal, Technical, Client, Resource)
- Health history logging

### Value Attribution (Module C.2)
- Opportunity value divided by number of collaborators
- Accurate per-person value calculation
- Prevents double-counting in team metrics

## Future Enhancements

- [ ] Contributor workspace ("My ERs" view)
- [ ] AI Architect technical profiling
- [ ] Smart Doc generator
- [ ] Sync Assist email composer
- [ ] Data persistence (LocalStorage/IndexedDB)
- [ ] Drag-and-drop priority reordering
- [ ] Advanced filtering and sorting
- [ ] Export functionality

## License

Proprietary - Internal Use Only
