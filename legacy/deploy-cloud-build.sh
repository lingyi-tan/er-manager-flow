#!/bin/bash

# ER Command Center - Simple Cloud Build Deployment
# This builds everything in the cloud (no local Docker needed)

set -e

PROJECT_ID="${GOOGLE_CLOUD_PROJECT:-$(gcloud config get-value project)}"
SERVICE_NAME="er-command-center"
REGION="us-central1"

echo "🚀 Deploying ER Command Center using Cloud Build"
echo "   Project: ${PROJECT_ID}"
echo "   Service: ${SERVICE_NAME}"
echo ""

# Submit build to Cloud Build
echo "☁️  Submitting build to Cloud Build..."
gcloud builds submit \
  --config cloudbuild.yaml \
  --project ${PROJECT_ID}

echo ""
echo "✅ Deployment complete!"
echo ""
echo "🔗 Your application is available at:"
gcloud run services describe ${SERVICE_NAME} --region ${REGION} --format 'value(status.url)' 2>/dev/null || echo "   Run 'gcloud run services list' to find the URL"
