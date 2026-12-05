# Before releasing a Serenity preview

Use a separate Supabase project and a preview deployment. Do not restore personal
journal/chat data into staging. Start with schema only, then apply
`secure_app_tables.sql`. Use two disposable accounts and synthetic text.

1. Configure the preview's Supabase URL and public anon key. Put the Gemini key
   in server environment variables only. Set Google OAuth credentials for the
   staging project; register its Supabase auth callback with Google, and allow
   the preview's tool return URLs in Supabase. Rebuild the preview.
2. In a private browser, open Mood Tracker, sign in with Google, complete the
   callback and confirm the account and destination. Save one synthetic mood
   and journal entry, refresh both pages, then check the home history date.
3. Send a neutral synthetic chat message. Check the preview's AI request status,
   the assistant response, and history after refresh. Do not log tokens or the
   prompt content. A direct provider response does not verify this integration.
4. Sign out, then sign in as account B. Confirm none of A's rows or home history
   are visible. With a low preview-only AI quota, confirm excess requests get
   HTTP 429 and the quota recovers after the minute. Clean up the test entries.
5. Record the preview commit, project reference, results and any failures, never
   credentials. Rotate any previously exposed database password separately and
   update direct database consumers. Retest those connections before release.

For a local SQL regression run, initialize an **empty disposable PostgreSQL
cluster** and create a database named `serenity_disposable_test`. Connect over
its private Unix socket and run `psql -X -d serenity_disposable_test -f tests/local-rls.sql`
from the app directory with PGHOST and PGPORT set to that cluster. The fixture
creates synthetic roles, a test auth.uid() implementation and minimal tables,
then applies the real migration. This is not an OAuth or hosted-schema test.
