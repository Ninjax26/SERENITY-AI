import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { supabase } from '@/supabaseClient';
import { paths } from '@/lib/destinations';

const practices = [
  { label: 'Reflect', title: 'Put one thought on paper.', detail: 'A blank page, a prompt, and room to change your mind.', path: paths.journal, action: 'Open journal' },
  { label: 'Unwind', title: 'Follow a slower rhythm.', detail: 'Choose a breathing pattern and set your own pace.', path: paths.mindfulness, action: 'Try a practice' },
  { label: 'Talk', title: 'Start with one sentence.', detail: 'Bring a thought to the companion. It does not need to be polished.', path: paths.chat, action: 'Open companion' },
] as const;

function CheckInHistory({ userId }: { userId: string }) {
  const [dates, setDates] = useState<string[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    const controller = new AbortController();
    async function load() {
      try {
        const { data, error } = await supabase.from('mood_entries').select('created_at')
          .eq('user_id', userId).order('created_at', { ascending: false }).limit(5).abortSignal(controller.signal);
        if (controller.signal.aborted) return;
        if (error) throw error;
        setDates((data ?? []).map(row => row.created_at));
      } catch {
        if (!controller.signal.aborted) setFailed(true);
      }
    }
    void load();
    return () => controller.abort();
  }, [userId, attempt]);
  return <div aria-live="polite" className="desk-history">
    <h3>Your latest check-ins</h3>
    {failed ? <p>History is unavailable. <button onClick={() => { setFailed(false); setAttempt(n => n + 1); }}>Try again</button></p>
      : dates === null ? <p>Reading your timeline...</p>
      : dates.length ? <ol aria-label="Latest first">{dates.map((date, i) => <li key={date + i}>
        <time dateTime={date}>{new Intl.DateTimeFormat(undefined, { month: 'short', day: 'numeric' }).format(new Date(date))}</time>
      </li>)}</ol> : <p>No saved check-ins yet. <Link to={paths.mood}>Make your first</Link></p>}
  </div>;
}

export default function TodayDesk() {
  const [selected, setSelected] = useState(0);
  const [userId, setUserId] = useState<string | null>(null);
  useEffect(() => {
    const { data } = supabase.auth.onAuthStateChange((_event, session) => setUserId(session?.user.id ?? null));
    return () => data.subscription.unsubscribe();
  }, []);
  const practice = practices[selected];
  return <section className="today-desk" aria-labelledby="desk-title">
    <div className="desk-layout">
      <div><p className="guide-folio">Practice selector / Field notes</p>
        <h2 id="desk-title">What fits right now?</h2>
        <div role="group" aria-label="Choose a practice" className="desk-choices">
          {practices.map((item, i) => <button key={item.label} aria-pressed={i === selected} onClick={() => setSelected(i)}>{item.label}</button>)}
        </div>
      </div>
      <div className="desk-entry">
        <span aria-hidden="true" className="desk-number">0{selected + 1}</span>
        <div aria-live="polite"><h3>{practice.title}</h3><p>{practice.detail}</p>
          <Link to={practice.path}>{practice.action} <ArrowRight aria-hidden="true" size={16} /></Link>
        </div>
      </div>
      {userId && <CheckInHistory key={userId} userId={userId} />}
    </div>
  </section>;
}
