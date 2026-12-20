import { Link } from 'react-router-dom';
import { ContinuousKolamDivider, KuthuvilakkuLamp } from './TamilArtwork';

export default function Footer() {
  return (
    <footer className="mt-auto red-oxide-floor text-ivory no-print">
      {/* Continuous white rice-flour kolam entrance border */}
      <div className="pt-2 px-2">
        <ContinuousKolamDivider className="w-full h-7" color="#FBF7F0" dotColor="#D9A21B" />
      </div>

      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <div className="grid gap-8 md:grid-cols-12 items-center">
          <div className="flex items-center gap-4 md:col-span-5">
            <div className="shrink-0 rounded-md border border-turmeric/35 bg-brown/45 p-2">
              <KuthuvilakkuLamp className="w-12 h-20" />
            </div>
            <div className="space-y-1.5">
              <p className="font-display text-lg font-bold text-sandalwood">
                Andaaz Se | <span className="font-tamil text-turmeric">பாட்டியின் கைமணம்</span>
              </p>
              <p className="font-tamil text-base font-medium text-ivory">
                அன்புடன், பாட்டியின் சமையலறையிலிருந்து.
              </p>
              <p className="text-xs text-sandalwood/85">
                Made with love, from Paati's kitchen.
              </p>
            </div>
          </div>

          <div className="flex flex-col items-start md:items-center gap-2 md:col-span-3">
            {/* Subtle banana leaf & jasmine flower motif strip */}
            <svg viewBox="0 0 180 34" className="h-8 w-44" fill="none" aria-hidden="true">
              <path
                d="M12 22 C45 6, 135 6, 168 22 C135 30, 45 30, 12 22 Z"
                fill="#486B35"
                stroke="#8FB078"
                strokeWidth="1.1"
              />
              <path d="M16 21 L164 21" stroke="#A7C492" strokeWidth="1" opacity="0.7" />
              {[52, 90, 128].map((cx) => (
                <g key={cx}>
                  <circle cx={cx} cy="16" r="4.2" fill="#FBF7F0" />
                  <circle cx={cx} cy="16" r="1.5" fill="#D9A21B" />
                </g>
              ))}
            </svg>
            <p className="text-[11px] text-sandalwood/80">
              Vazhai Ilai · Malligai · Kuthuvilakku
            </p>
          </div>

          <nav
            aria-label="Footer navigation"
            className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-sandalwood md:col-span-4 md:justify-end"
          >
            <Link to="/" className="hover:text-turmeric transition-colors">
              Home (முகப்பு)
            </Link>
            <a href="/#collection" className="hover:text-turmeric transition-colors">
              Paati's Recipes
            </a>
            <Link to="/upload" className="hover:text-turmeric transition-colors">
              Record Recipe
            </Link>
            <Link to="/history" className="hover:text-turmeric transition-colors">
              Recipe Diary
            </Link>
            <a href="/#about" className="hover:text-turmeric transition-colors">
              About Us
            </a>
          </nav>
        </div>
      </div>

      <div className="saree-border w-full" />
    </footer>
  );
}
