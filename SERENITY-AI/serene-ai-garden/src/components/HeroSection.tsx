import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, RotateCcw } from 'lucide-react';
import { paths } from '@/lib/destinations';
import './field-guide.css';

const prompts = [
  ['Look around', 'Find one colour in the room you did not notice before.'],
  ['Listen', 'Notice a sound nearby. Then listen for one farther away.'],
  ['Settle in', 'Notice where the floor or chair meets your body.'],
] as const;

export default function HeroSection() {
  const [step, setStep] = useState(0);
  const done = step === prompts.length;
  return (
    <section className="field-guide">
      <div className="guide-spread">
        <div>
          <p className="guide-folio">Serenity / A daily field guide</p>
          <h1>A little room<br /><em>to notice.</em></h1>
          <p className="guide-deck">Name what you feel, leave a note for later, or take a quiet minute right here.</p>
          <div className="guide-actions">
            <Link className="guide-primary" to={paths.mood}>Check in with yourself <ArrowRight size={17} /></Link>
            <Link to={paths.journal}>Open journal</Link>
          </div>
          <Link className="guide-support" to="/crisis-resources">Looking for immediate support?</Link>
        </div>
        <div className="guide-plate">
          <div className="guide-caption"><span>Field exercise</span><span>Plate 01</span></div>
          <svg className="guide-land" viewBox="0 0 410 156" aria-hidden="true">
            <circle cx="302" cy="38" r="25" fill="#f1b876" />
            {Array.from({length: 13}, (_, i) => (
              <path key={i} d={`M-15 ${82+i*5} Q55 ${10+i*3} 140 ${77+i*5} T285 ${66+i*7} T440 ${54+i*7}`}
                fill="none" stroke="#b6cdb9" strokeWidth={i % 4 === 0 ? 2 : 1} />
            ))}
          </svg>
          <div aria-live="polite" aria-atomic="true" className="guide-prompt">
            <p className="guide-folio">{done ? 'Practice complete' : `Grounding / 0${step + 1} of 03`}</p>
            <h2>{done ? 'Back to your day.' : prompts[step][0]}</h2>
            <p>{done ? 'Stay here a moment or move on when you feel ready.' : prompts[step][1]}</p>
          </div>
          <button type="button" onClick={() => setStep(value => (value + 1) % (prompts.length + 1))}>
            {done ? 'Start again' : step === prompts.length - 1 ? 'Finish practice' : 'Next prompt'}
            {done ? <RotateCcw size={17} /> : <ArrowRight size={17} />}
          </button>
        </div>
      </div>
    </section>
  );
}
