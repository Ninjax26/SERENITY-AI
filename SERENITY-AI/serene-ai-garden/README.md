

## A short interview demo

Start on Home and complete the three-step grounding exercise: it needs no account,
model request, or saved personal data. Open Mood Tracker and refresh: the URL is
the source of truth. In Mindfulness, compare box breathing (four phases) with
4-7-8 breathing (three phases). Games load only when opened.

- **Engineering tradeoff:** breathing uses elapsed time against a monotonic deadline,
  not a count of timer callbacks. A delayed callback catches up to the correct phase.
- **Graceful startup:** missing public Supabase settings show configuration guidance
  before the application imports the database client.
- **Verify locally:** run `npm test`, `npm run typecheck`, `npm run lint`, and
  `npm run build`. Start `npm run preview`, then run `npm run test:browser` in
  another terminal. Set `CHROME_PATH` for a non-macOS Chrome executable and
  `SMOKE_URL` if preview runs on a different loopback port. Build with public
  Supabase settings for the browser check. The smoke test blocks off-origin requests;
  it checks rendering and navigation, not real account data or model availability.
- **Database rollout:** deploy the updated quota function from
  `supabase/secure_app_tables.sql` after staging review. Git changes alone do not
  update the hosted database.
