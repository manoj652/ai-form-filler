#!/bin/bash
set -e
PROJECT_ID="${GCP_PROJECT_ID:-your-project}"
REGION="${GCP_REGION:-us-central1}"
gcloud services enable run.googleapis.com artifactregistry.googleapis.com aiplatform.googleapis.com firestore.googleapis.com --project=$PROJECT_ID
gcloud artifacts repositories create ai-form-filler --repository-format=docker --location=$REGION --project=$PROJECT_ID --quiet 2>/dev/null || true
IMAGE_TAG="$REGION-docker.pkg.dev/$PROJECT_ID/ai-form-filler/ai-form-filler:latest"
gcloud builds submit --tag=$IMAGE_TAG --project=$PROJECT_ID
gcloud run deploy ai-form-filler --image=$IMAGE_TAG --platform=managed --region=$REGION --allow-unauthenticated --project=$PROJECT_ID
echo "Done!"
