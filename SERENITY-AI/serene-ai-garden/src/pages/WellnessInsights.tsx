import { supabase } from '../supabaseClient';
import { useAuthUser } from '@/hooks/use-auth-user';
import GuideHeading from '@/components/GuideHeading';
import { Link } from 'react-router-dom';
import { useToast } from '@/hooks/use-toast';
import DashboardOverview from '../components/DashboardOverview';
import Navigation from '../components/Navigation';

const WellnessInsights = () => {
  const user = useAuthUser();
  const { toast } = useToast();

  const signIn = async () => {
    const { error } = await supabase.auth.signInWithOAuth({ provider: 'google', options: { redirectTo: window.location.origin + window.location.pathname } });
    if (error) toast({title:'Could not start sign-in', description:error.message, variant:'destructive'});
  };

  if (user === undefined) {
    return (
      <div className="min-h-screen guide-canvas">
        <Navigation />
        <div role="status" className="guide-reading">Opening your insights...</div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen guide-canvas">
        <Navigation />
        <main className="guide-reading">
          <GuideHeading label="Plate 05 / Wellness insights" title="A week in perspective." description="Your saved check-ins and journal entries come together here. Sign in to see your own patterns." />
          <div className="flex flex-wrap items-center gap-5"><button className="guide-action" onClick={signIn}>Sign in with Google</button>
            <Link className="underline underline-offset-4" to="/moodtracking">Explore mood tracking</Link></div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen guide-canvas">
      <Navigation />
      <div className="min-w-0 overflow-x-hidden"><DashboardOverview key={user.id} userId={user.id} /></div>
    </div>
  );
};

export default WellnessInsights;
