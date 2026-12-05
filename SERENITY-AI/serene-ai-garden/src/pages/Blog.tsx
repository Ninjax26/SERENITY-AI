import { Link } from 'react-router-dom';
import GuideHeading from '@/components/GuideHeading';

const prompts = [
  ['01','Mood tracker','Give the day a name.','Before looking at the mood options, pick one word for today. Choose the closest match and leave a note about what influenced it.','/moodtracking','Try a check-in'],
  ['02','Journal','Start in the middle.','Skip the introduction. Start with “The part I keep thinking about is…” and write three lines. A fragment is enough.','/smartjournaling','Open your journal'],
  ['03','Community','Notice a small win.','Think of one ordinary thing that went better than expected. If you want to share, describe the moment without naming other people.','/community','Visit the circle'],
] as const;
export default function Blog() {
  return <div className="guide-reading"><GuideHeading label="Notebook / Field notes" title="Notes to put into practice." description="Three starting points for days when a blank page feels a little too blank." />
    {prompts.map(([number,label,title,body,to,action])=><section key={number} className="mb-6 grid gap-4 sm:grid-cols-[8rem_1fr]">
      <p className="guide-kicker">{number} / {label}</p><div><h2 className="text-3xl">{title}</h2><p className="my-3 max-w-prose leading-7">{body}</p>
        <Link to={to} className="font-semibold underline underline-offset-4">{action}</Link></div>
    </section>)}
  </div>;
}
