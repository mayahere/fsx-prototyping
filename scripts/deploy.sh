#!/usr/bin/env bash
# Deploy FSX prototype to S3 (bucket: fsx-prototype) and optionally invalidate CloudFront.
# Usage: ./scripts/deploy.sh   or   npm run deploy
# Set CF_DISTRIBUTION_ID to invalidate CloudFront after upload.

set -e

S3_BUCKET="${S3_BUCKET:-fsx-prototype}"
AWS_REGION="${AWS_REGION:-ap-southeast-1}"
CF_DISTRIBUTION_ID="${CF_DISTRIBUTION_ID:-EIJ6RA4FFJ0ZG}"

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_ROOT="$(cd "$SCRIPT_DIR/.." && pwd)"
DIST_DIR="$PROJECT_ROOT/dist"

echo "==> Building..."
cd "$PROJECT_ROOT"
npm run build

if [[ ! -d "$DIST_DIR" ]]; then
  echo "Error: dist/ not found after build."
  exit 1
fi

echo "==> Syncing to s3://$S3_BUCKET ..."
aws s3 sync "$DIST_DIR" "s3://$S3_BUCKET" \
  --region "$AWS_REGION" \
  --delete \
  --cache-control "public, max-age=31536000, immutable" \
  --exclude "index.html"

aws s3 cp "$DIST_DIR/index.html" "s3://$S3_BUCKET/index.html" \
  --region "$AWS_REGION" \
  --cache-control "public, max-age=0, must-revalidate" \
  --content-type "text/html"

echo "==> Upload complete."

if [[ -n "$CF_DISTRIBUTION_ID" ]]; then
  echo "==> Invalidating CloudFront (distribution: $CF_DISTRIBUTION_ID)..."
  aws cloudfront create-invalidation \
    --distribution-id "$CF_DISTRIBUTION_ID" \
    --paths "/*"
  echo "==> Invalidation created."
fi

echo "==> Done. Open your CloudFront URL to verify."
