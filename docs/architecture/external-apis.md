# External APIs

## Chrome Web Store API

- **Purpose:** Extension distribution and updates
- **Documentation:** https://developer.chrome.com/docs/webstore/
- **Base URL(s):** https://www.googleapis.com/chromewebstore/v1.1/
- **Authentication:** OAuth 2.0
- **Rate Limits:** Standard Google API quotas

**Key Endpoints Used:**
- `GET /items/{item_id}` - Extension details
- `POST /items` - Upload new version
- `PUT /items/{item_id}` - Update extension

**Integration Notes:** Limited to extension publishing and management

## Stripe API

- **Purpose:** Payment processing and subscription management
- **Documentation:** https://stripe.com/docs/api
- **Base URL(s):** https://api.stripe.com/v1/
- **Authentication:** API key (Bearer token)
- **Rate Limits:** Standard Stripe rate limits

**Key Endpoints Used:**
- `POST /customers` - Create customer
- `POST /subscriptions` - Create subscription
- `GET /subscriptions/{id}` - Get subscription status
- `POST /checkout/sessions` - Create checkout session
- `POST /invoices` - Create invoice

**Integration Notes:** Webhook integration for real-time subscription updates

## AWS S3 API

- **Purpose:** File storage for screenshots and generated documents
- **Documentation:** https://docs.aws.amazon.com/AmazonS3/latest/API/Welcome.html
- **Base URL(s):** https://s3.{region}.amazonaws.com/
- **Authentication:** AWS Signature v4
- **Rate Limits:** High volume, service-specific limits

**Key Endpoints Used:**
- `PUT /{bucket}/{key}` - Upload files
- `GET /{bucket}/{key}` - Download files
- `DELETE /{bucket}/{key}` - Delete files
- `POST /{bucket}?delete` - Batch delete

**Integration Notes:** Pre-signed URLs for secure client-side uploads
