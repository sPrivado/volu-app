# Deploy
#   supabase functions deploy analyze-receipt
# Secrets
#   supabase secrets set GEMINI_API_KEY=your_key
#
# Client calls:
#   POST /functions/v1/analyze-receipt
#   Authorization: Bearer <user_jwt>
#   Body: { "imageBase64": "...", "mimeType": "image/jpeg" }
