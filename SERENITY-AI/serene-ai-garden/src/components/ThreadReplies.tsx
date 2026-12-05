import { useEffect, useState } from 'react';
import { supabase } from '@/supabaseClient';

type Reply = { id: string; author: string | null; content: string };
export default function ThreadReplies({ postId, userId }: { postId: string; userId: string | null }) {
  const [rows, setRows] = useState<Reply[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [draft, setDraft] = useState('');
  const [sending, setSending] = useState(false);
  const [notice, setNotice] = useState('');
  async function send() {
    if (!userId || !draft.trim() || sending) return;
    setSending(true); setNotice('');
    try {
      const { data, error: authError } = await supabase.auth.getUser();
      if (authError || data.user?.id !== userId) throw new Error('session');
      const { error } = await supabase.from('replies').insert({
        post_id: postId, content: draft.trim(), author: data.user.user_metadata?.full_name || 'Community member',
      });
      if (error) throw error;
      setDraft(''); setFailed(false); setAttempt(n => n + 1); setNotice('Reply published.');
    } catch { setNotice('Reply not posted. Your draft is still here.'); }
    finally { setSending(false); }
  }
  useEffect(() => {
    const controller = new AbortController();
    async function load() {
      try {
        const result = await supabase.from('replies').select('id,author,content')
          .eq('post_id', postId).order('created_at', { ascending: false }).limit(20).abortSignal(controller.signal);
        if (result.error) throw result.error;
        if (!controller.signal.aborted) setRows(result.data ?? []);
      } catch { if (!controller.signal.aborted) setFailed(true); }
    }
    void load();
    return () => controller.abort();
  }, [postId, attempt]);
  return <section aria-label="Recent replies" aria-live="polite" className="mt-4 border-l-2 border-emerald-600 pl-4 text-sm">
    {failed ? <button className="underline" onClick={() => { setFailed(false); setAttempt(n => n + 1); }}>Replies unavailable. Try again</button>
      : !rows ? <p>Loading replies...</p> : !rows.length ? <p>No replies yet.</p>
      : <><h3 className="font-semibold">Recent replies</h3><ol>{rows.map(row => <li key={row.id} className="mt-3">
        <strong>{row.author || 'Community member'}</strong><p className="whitespace-pre-wrap break-words">{row.content}</p>
      </li>)}</ol></>}
    {userId ? <form className="mt-4 grid gap-2" onSubmit={event => { event.preventDefault(); void send(); }}>
      <label className="font-semibold">Add a reply<textarea value={draft} maxLength={1200} disabled={sending}
        onChange={event => setDraft(event.target.value)} rows={2} className="mt-1 block w-full rounded border bg-background p-2 font-normal" /></label>
      <button disabled={sending || !draft.trim()} className="justify-self-start rounded bg-emerald-800 px-3 py-2 text-white disabled:opacity-50">{sending ? 'Posting...' : 'Post reply'}</button>
    </form> : <p className="mt-3 text-muted-foreground">Sign in to join the discussion.</p>}
    {notice && <p role="status">{notice}</p>}
  </section>;
}
