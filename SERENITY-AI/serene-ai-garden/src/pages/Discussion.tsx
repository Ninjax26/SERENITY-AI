import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import GuideHeading from '@/components/GuideHeading';
import Navigation from '@/components/Navigation';
import ThreadReplies from '@/components/ThreadReplies';
import { supabase } from '@/supabaseClient';

type Entry = { id: string; title: string; content: string; author: string | null; created_at: string };
type Result = { state: 'loading' | 'missing' | 'error' } | { state:'ready'; post: Entry };

function DiscussionBody({ id }: { id: string }) {
  const [result, setResult] = useState<Result>({state:'loading'});
  const [attempt, setAttempt] = useState(0);
  const [userId, setUserId] = useState<string | null>(null);
  useEffect(() => {
    const {data} = supabase.auth.onAuthStateChange((_event,session) => setUserId(session?.user.id ?? null));
    return () => data.subscription.unsubscribe();
  }, []);
  useEffect(() => {
    if (!/^[a-f\d]{8}(-[a-f\d]{4}){3}-[a-f\d]{12}$/i.test(id)) { setResult({state:'missing'}); return; }
    const controller = new AbortController();
    async function read() {
      try {
        const {data,error} = await supabase.from('posts').select('id,title,content,author,created_at')
          .eq('id',id).abortSignal(controller.signal).maybeSingle();
        if (controller.signal.aborted) return;
        if (error) throw error;
        setResult(data ? {state:'ready',post:data} : {state:'missing'});
      } catch { if (!controller.signal.aborted) setResult({state:'error'}); }
    }
    void read();
    return () => controller.abort();
  }, [id,attempt]);
  return <main className="guide-reading">
    <Link to="/community" className="mb-6 inline-block underline underline-offset-4">Back to Serenity Circle</Link>
    {result.state === 'ready' ? <article>
      <GuideHeading label="Serenity Circle / Discussion" title={result.post.title} />
      <p className="mb-5 text-sm">{result.post.author || 'Community member'} · <time dateTime={result.post.created_at}>{new Date(result.post.created_at).toLocaleDateString()}</time></p>
      <p className="whitespace-pre-wrap break-words leading-7">{result.post.content}</p>
      <ThreadReplies key={userId ?? 'guest'} postId={id} userId={userId}/>
    </article> : result.state === 'loading' ? <p role="status">Opening discussion...</p> :
      <><GuideHeading label="Serenity Circle" title={result.state === 'missing' ? 'Discussion not found.' : 'This discussion could not load.'} />
        {result.state === 'error' && <button className="guide-action" onClick={() => { setResult({state:'loading'}); setAttempt(n=>n+1); }}>Try again</button>}</>}
  </main>;
}

export default function Discussion() {
  const {postId=''} = useParams();
  return <div className="guide-canvas min-h-screen"><Navigation/><DiscussionBody key={postId} id={postId}/></div>;
}
