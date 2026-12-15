import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import Navbar from '../components/ui/Navbar';
import { setPageMeta } from '../utils/seo';

export default function NotFoundPage() {
  useEffect(() => {
    setPageMeta({
      title: '404 Wrong Gym — GYMVERSE',
      description: 'Page not found. Head back to GYMVERSE home.',
    });
  }, []);

  return (
    <div
      className="min-h-[100svh] bg-[#F1F1F3] text-[#0C0D10]"
      style={{ '--accent': '#10409C', '--accent-secondary': '#032568' }}
    >
      <Navbar />
      <main
        id="main-content"
        className="flex min-h-[100svh] flex-col items-center justify-center px-4 text-center"
      >
        <p className="font-grotesk text-6xl font-light tracking-tight text-[#123E98] sm:text-7xl">
          404
        </p>
        <h1
          className="font-grotesk mt-2 font-medium tracking-tight text-[#0C0D10]"
          style={{ fontSize: 'clamp(2.5rem, 7vw, 4.5rem)' }}
        >
          Wrong Gym.
        </h1>
        <p className="mt-3 max-w-md text-base text-[#525866]">
          This link doesn&apos;t lead to any active club. Head back home and pick your arena.
        </p>
        <Link
          to="/"
          className="mt-8 inline-flex min-h-[46px] items-center gap-2 rounded-full bg-[#032568] px-7 text-sm font-semibold text-white transition-colors hover:bg-[#123E98]"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Home
        </Link>
      </main>
    </div>
  );
}
