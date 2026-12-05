-- Disposable, empty local Postgres only. Never point this fixture at Supabase.
\set ON_ERROR_STOP on
SELECT current_database() = 'serenity_disposable_test' AND inet_server_addr() IS NULL AS safe \gset
\if :safe
\else
  \echo 'Requires a Unix socket and database named serenity_disposable_test'
  \quit 1
\endif
CREATE ROLE anon;
CREATE ROLE authenticated;
CREATE SCHEMA auth;
CREATE FUNCTION auth.uid() RETURNS uuid LANGUAGE sql STABLE AS
$$ SELECT current_setting('request.jwt.claim.sub', true)::uuid $$;
GRANT USAGE ON SCHEMA auth TO authenticated;
CREATE TABLE chat_messages(user_id uuid, created_at timestamptz, content text);
CREATE TABLE journal_entries(LIKE chat_messages);
CREATE TABLE mood_entries(user_id uuid, created_at timestamptz, mood int);
CREATE TABLE posts(id int, user_id uuid, created_at timestamptz, updated_at timestamptz, title text, content text, author text);
CREATE TABLE post_votes(post_id int, user_id uuid);
GRANT SELECT, INSERT ON ALL TABLES IN SCHEMA public TO authenticated;
\ir ../supabase/secure_app_tables.sql

SET ROLE authenticated;
SET request.jwt.claim.sub = '00000000-0000-4000-8000-000000000001';
INSERT INTO chat_messages(user_id,content) VALUES(auth.uid(),'fixture');
INSERT INTO journal_entries(user_id,content) VALUES(auth.uid(),'fixture');
INSERT INTO mood_entries(user_id,mood) VALUES(auth.uid(),3);
DO $$
BEGIN
  IF (SELECT count(*) FROM mood_entries) <> 1 OR (SELECT count(*) FROM chat_messages) <> 1 OR (SELECT count(*) FROM journal_entries) <> 1
    THEN RAISE EXCEPTION 'Owner cannot read saved entries'; END IF;
  IF NOT public.consume_model_quota(1,60) THEN RAISE EXCEPTION 'First hit denied'; END IF;
  IF public.consume_model_quota(1,1) OR public.consume_model_quota(1,60) OR public.consume_model_quota(1001,60)
    THEN RAISE EXCEPTION 'Quota bounds failed'; END IF;
END $$;
SET request.jwt.claim.sub = '00000000-0000-4000-8000-000000000002';
DO $$
BEGIN
  IF EXISTS(SELECT FROM chat_messages) OR EXISTS(SELECT FROM journal_entries) OR EXISTS(SELECT FROM mood_entries)
    THEN RAISE EXCEPTION 'Second identity saw private data'; END IF;
  IF NOT public.consume_model_quota(1,60) THEN RAISE EXCEPTION 'Quota leaked between identities'; END IF;
  IF has_function_privilege('anon','public.consume_model_quota(integer,integer)','EXECUTE')
    THEN RAISE EXCEPTION 'Anonymous quota execution granted'; END IF;
END $$;
\echo 'PASS: owner saves, cross-account visibility and quota contract.'
