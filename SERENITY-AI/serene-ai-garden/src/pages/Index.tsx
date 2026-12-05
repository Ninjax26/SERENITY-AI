import { Navigate, useLocation } from 'react-router-dom';
import Navigation from '@/components/Navigation';
import TodayDesk from '@/components/TodayDesk';
import HeroSection from '@/components/HeroSection';
import FeatureShowcase from '@/components/FeatureShowcase';
import Footer from '@/components/Footer';
import { legacyDestination } from '@/lib/destinations';

export default function Index() {
  const { search, hash } = useLocation();
  const destination = legacyDestination(search);
  if (destination) return <Navigate replace to={{ pathname: destination, hash }} />;
  return (
    <>
      <Navigation />
      <main><HeroSection /><TodayDesk /><FeatureShowcase /></main>
      <Footer />
    </>
  );
}
