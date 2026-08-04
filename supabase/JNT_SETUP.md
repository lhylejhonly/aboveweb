# J&T Shipment Setup

This project uses Supabase Edge Functions so J&T credentials stay server-side.

## 1. Run the database migration

Run `supabase/shipments.sql` in the Supabase SQL Editor.

## 2. Deploy functions

```bash
supabase functions deploy jnt-shipment
supabase functions deploy jnt-shipment-webhook
```

## 3. Set secrets

```bash
supabase secrets set JNT_MOCK_MODE=true
supabase secrets set JNT_API_BASE_URL="https://your-jnt-api-base-url"
supabase secrets set JNT_API_KEY="your-api-key"
supabase secrets set JNT_API_SECRET="your-api-secret-or-signing-secret"
supabase secrets set JNT_CUSTOMER_CODE="your-merchant-code"
supabase secrets set JNT_WEBHOOK_SECRET="your-webhook-secret"
```

Keep `JNT_MOCK_MODE=true` for local/admin testing. Set `JNT_MOCK_MODE=false` only after replacing the placeholder endpoint paths in `supabase/functions/jnt-shipment/index.ts` with the exact endpoints/signature rules from your J&T merchant documentation.

## 4. Webhook URL

Configure your J&T/provider dashboard webhook URL to:

```text
https://YOUR_PROJECT_REF.supabase.co/functions/v1/jnt-shipment-webhook
```

If your provider supports custom headers, send:

```text
x-webhook-secret: your-webhook-secret
```

## Notes

J&T API contracts differ by country and merchant account. The adapter is intentionally isolated in the Edge Function. Update only `callJntApi`, `createShipmentWithProvider`, `trackShipmentWithProvider`, and `cancelShipmentWithProvider` when J&T gives you the final request signing and endpoint documentation.
