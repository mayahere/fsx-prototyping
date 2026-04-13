# Deploy FSX Prototype to S3 + CloudFront

Step-by-step guide to deploy the frontend-only prototype to AWS S3 bucket **fsx-prototype** with CloudFront.

---

## Prerequisites

- **AWS CLI** installed and configured (`aws configure` with access key, secret, region).
- **Node.js** and npm (for `npm run build`).
- S3 bucket name: **fsx-prototype** (will be created if it doesn’t exist).

---

## Step 1: Build the app

From the `fsx-prototyping` folder:

```bash
cd fsx-prototyping
npm install
npm run build
```

This produces static files in the **`dist/`** folder (Vite default).

---

## Step 2: Create S3 bucket (if it doesn’t exist)

```bash
# Set your preferred region, e.g. ap-southeast-1
export AWS_REGION=ap-southeast-1

# Create bucket
aws s3 mb s3://fsx-prototype --region $AWS_REGION

# Optional: block public access (we'll use CloudFront only, no direct S3 website)
aws s3api put-public-access-block \
  --bucket fsx-prototype \
  --public-access-block-configuration \
  "BlockPublicAcls=true,IgnorePublicAcls=true,BlockPublicPolicy=true,RestrictPublicBuckets=true"
```

---

## Step 3: Upload build output to S3

```bash
# Sync dist/ to S3 (delete removed files, set cache headers)
aws s3 sync dist/ s3://fsx-prototype \
  --delete \
  --cache-control "public, max-age=31536000, immutable" \
  --exclude "index.html"

# index.html: short cache so updates are visible quickly
aws s3 cp dist/index.html s3://fsx-prototype/index.html \
  --cache-control "public, max-age=0, must-revalidate" \
  --content-type "text/html"
```

---

## Step 4: Create CloudFront distribution

1. **AWS Console** → **CloudFront** → **Create distribution**.

2. **Origin settings**
   - **Origin domain**: choose the S3 bucket **fsx-prototype.s3.us-east-1.amazonaws.com** (or your region).
   - **Origin access**: **Origin access control settings (recommended)** → Create new OAC → use default → Create.
   - **Origin path**: leave blank.

3. **Default cache behavior**
   - **Viewer protocol policy**: Redirect HTTP to HTTPS.
   - **Allowed HTTP methods**: GET, HEAD, OPTIONS.
   - **Cache policy**: CachingOptimized (or create a custom one if you prefer).

4. **Settings**
   - **Price class**: Use default or choose a cheaper class (e.g. Use only North America and Europe).
   - **Alternate domain names (CNAME)**: optional (e.g. `prototype.yourdomain.com`).
   - **Custom SSL certificate**: optional; needed only if you use a custom domain.

5. **Create distribution**. Note the **Distribution domain name** (e.g. `d1234abcd.cloudfront.net`).

---

## Step 5: Allow CloudFront to read from S3 (bucket policy)

After creating the distribution, CloudFront shows a **Copy policy** snippet. Apply it to the bucket:

1. CloudFront → your distribution → **Origin** tab → select the S3 origin → **Edit**.
2. Under **Bucket policy**, click **Copy policy**.
3. **S3** → **fsx-prototype** → **Permissions** → **Bucket policy** → **Edit** → paste and save.

Or set it manually (replace `DISTRIBUTION_ARN` and `BUCKET_ARN`):

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Sid": "AllowCloudFrontServicePrincipal",
      "Effect": "Allow",
      "Principal": {
        "Service": "cloudfront.amazonaws.com"
      },
      "Action": "s3:GetObject",
      "Resource": "BUCKET_ARN/*",
      "Condition": {
        "StringEquals": {
          "AWS:SourceArn": "DISTRIBUTION_ARN"
        }
      }
    }
  ]
}
```

- `BUCKET_ARN`: `arn:aws:s3:::fsx-prototype`
- `DISTRIBUTION_ARN`: e.g. `arn:aws:cloudfront::ACCOUNT_ID:distribution/DISTRIBUTION_ID`

---

## Step 6: SPA routing – custom error responses (404 → index.html)

So client-side routes (e.g. `/dashboard`) work when opening the URL directly:

1. **CloudFront** → your distribution → **Error pages** tab.
2. **Create custom error response**:
   - **HTTP error code**: 403.
   - **Customize error response**: Yes.
   - **Response page path**: `/index.html`.
   - **HTTP response code**: 200.
3. Create another for **404** with the same settings (path `/index.html`, response 200).

---

## Step 7: Test the deployment

- Open: `https://YOUR_DISTRIBUTION_DOMAIN.cloudfront.net`
- Try a direct link to a route (e.g. `/dashboard`) to confirm the SPA error responses work.

---

## Step 8: Future updates (redeploy)

```bash
npm run build
aws s3 sync dist/ s3://fsx-prototype --delete \
  --cache-control "public, max-age=31536000, immutable" \
  --exclude "index.html"
aws s3 cp dist/index.html s3://fsx-prototype/index.html \
  --cache-control "public, max-age=0, must-revalidate" \
  --content-type "text/html"
```

Then invalidate CloudFront cache so changes show immediately:

```bash
# Replace DISTRIBUTION_ID with your CloudFront distribution ID
aws cloudfront create-invalidation --distribution-id DISTRIBUTION_ID --paths "/*"
```

---

## Optional: One-command deploy script

From the project root you can run:

```bash
./scripts/deploy.sh
```

Set environment variables (or edit the script):

- `AWS_REGION` (default: us-east-1)
- `S3_BUCKET=fsx-prototype`
- `CF_DISTRIBUTION_ID` (your CloudFront distribution ID, for invalidation)

---

## Summary checklist

| Step | Action |
|------|--------|
| 1 | `npm run build` |
| 2 | Create S3 bucket `fsx-prototype` (if needed) |
| 3 | Upload `dist/` to S3 (sync + index.html) |
| 4 | Create CloudFront distribution (S3 as origin, OAC) |
| 5 | Add bucket policy so CloudFront can read S3 |
| 6 | Add custom error responses 403 and 404 → `/index.html` (200) |
| 7 | Test URL and client-side routes |
| 8 | For updates: build, sync, invalidate CloudFront |
