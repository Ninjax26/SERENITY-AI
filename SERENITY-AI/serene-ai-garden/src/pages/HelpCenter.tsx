import { Link } from 'react-router-dom';
import GuideHeading from '@/components/GuideHeading';

const questions = [
  ['Where do I start?', 'Try the grounding exercise on Home. Each step waits for you; there is no timer or sign-in required.', '/', 'Open the field guide'],
  ['Where do my check-ins go?', 'Sign in before saving a mood. Your recent check-ins appear in Mood Tracker, and Insights brings together your saved activity.', '/moodtracking', 'Open mood tracker'],
  ['How do I share a discussion?', 'Open a title in Serenity Circle and copy the address from your browser. It points directly to the discussion. Posts and replies are public; leave identifying details out.', '/community', 'Visit Serenity Circle'],
  ['How do I reach the team?', 'Use the contact directory for product feedback or technical questions. Please do not send passwords or private journal entries.', '/contact', 'Open contact directory'],
] as const;

export default function HelpCenter() {
  return <div className="guide-reading">
    <GuideHeading label="Reference / Help" title="Find your way around." description="Choose a question for a short answer and a link to the right place." />
    {questions.map(([title,body,to,label])=><details key={title} className="border-b border-current/25 py-4">
      <summary className="cursor-pointer font-serif text-xl font-semibold">{title}</summary>
      <p className="my-3 max-w-prose leading-7">{body}</p><Link className="underline underline-offset-4" to={to}>{label}</Link>
    </details>)}
  </div>;
}
