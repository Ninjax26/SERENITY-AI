import { Link } from 'react-router-dom';
import PublicPageFrame from '@/components/PublicPageFrame';
import GuideHeading from '@/components/GuideHeading';

export default function NotFound() {
  return <PublicPageFrame><div className="guide-reading">
    <GuideHeading label="404 / Navigation" title="This page is missing." description="The address may have changed. Your tools are still in the field guide." />
    <Link className="guide-action" to="/">Back to the field guide</Link>
  </div></PublicPageFrame>;
}
