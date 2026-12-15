import { Link } from 'react-router-dom';
import { Activity } from 'lucide-react';
import { APP_CONFIG } from '../../config';
import { buildWhatsAppUrl } from '../../utils/ui';

export default function Footer() {
  return (
    <footer className="border-t border-black/[0.06] bg-[#EEEDF0] text-[#0C0D10]">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-16">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <Link to="/" className="inline-flex items-center gap-2">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#032568] text-white">
                <Activity className="h-4 w-4" strokeWidth={2.2} />
              </span>
              <span className="font-grotesk text-lg font-bold tracking-[0.06em] uppercase text-[#0C0D10]">
                GYMVERSE
              </span>
            </Link>
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-[#525866]">
              A unisex multi-gym platform built for people who show up — real clubs, transparent
              plans, and instant GPay passes.
            </p>
          </div>

          <div className="lg:col-span-2">
            <h3 className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#6B7280]">
              Explore
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-[#0C0D10]">
              <li>
                <Link to="/" className="hover:text-[#123E98]">
                  Home
                </Link>
              </li>
              <li>
                <Link to="/gyms" className="hover:text-[#123E98]">
                  All Gyms
                </Link>
              </li>
              <li>
                <Link to="/about" className="hover:text-[#123E98]">
                  About
                </Link>
              </li>
              <li>
                <Link to="/about#partner" className="hover:text-[#123E98]">
                  List Your Gym
                </Link>
              </li>
            </ul>
          </div>

          <div className="lg:col-span-3">
            <h3 className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#6B7280]">
              Hours
            </h3>
            <ul className="mt-4 space-y-2 text-sm text-[#0C0D10]">
              <li>Partner Clubs: 5:00 AM – 10:30 PM</li>
              <li className="text-[#525866]">Selected arenas open 24/7</li>
            </ul>
          </div>

          <div className="lg:col-span-2">
            <h3 className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#6B7280]">
              Follow
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-[#0C0D10]">
              <li>
                <a
                  href={buildWhatsAppUrl(
                    APP_CONFIG.platformWhatsApp,
                    'Hi GYMVERSE! I would like to know more about partner gyms.'
                  )}
                  target="_blank"
                  rel="noreferrer"
                  className="hover:text-[#123E98]"
                >
                  WhatsApp
                </a>
              </li>
              <li>
                <a
                  href="#instagram"
                  onClick={(e) => e.preventDefault()}
                  className="hover:text-[#123E98]"
                >
                  Instagram
                </a>
              </li>
              <li>
                <a href="mailto:hello@gymverse.local" className="hover:text-[#123E98]">
                  Email
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-start justify-between gap-2 border-t border-black/[0.06] pt-6 text-xs text-[#6B7280] sm:flex-row sm:items-center">
          <p>© {new Date().getFullYear()} GYMVERSE. All clubs welcome every body.</p>
          <p>Unisex multi-gym platform</p>
        </div>
      </div>
    </footer>
  );
}
