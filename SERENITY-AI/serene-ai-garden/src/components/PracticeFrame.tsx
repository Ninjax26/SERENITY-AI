import { Fragment, useEffect, useState, type ReactNode } from 'react';
import { supabase } from '@/supabaseClient';
import { Link } from 'react-router-dom';
import Navigation from './Navigation';

export default function PracticeFrame({ children, plate, title }: {
  children: ReactNode; plate: string; title: string;
}) {
  const [accountId, setAccountId] = useState<string | null | undefined>(undefined);
  useEffect(() => {
    const { data } = supabase.auth.onAuthStateChange((_event, session) => {
      setAccountId(session?.user.id ?? null);
    });
    return () => data.subscription.unsubscribe();
  }, []);
  return (
    <div className="min-h-screen bg-background text-foreground">
      <Navigation />
      <div className="border-b border-stone-300 bg-[#f6f1e5] text-[#203e34] dark:border-slate-700 dark:bg-[#1c2a26] dark:text-[#f0eadc]">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 font-mono text-xs sm:px-8">
          <span><Link className="underline underline-offset-4" to="/">Field guide</Link> / {title}</span>
          <span>Plate {plate}</span>
        </div>
      </div>
      {accountId === undefined ? <p role="status" className="px-4 py-8">Opening practice...</p> :
        <Fragment key={accountId ?? 'guest'}>{children}</Fragment>}
    </div>
  );
}
