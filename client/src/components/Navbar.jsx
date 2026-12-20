import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Mic, BookOpen, LogOut, Menu, X, Home, UtensilsCrossed, Info, User } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { ClayPotLogo, KolamCornerMotif } from './TamilArtwork';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = () => {
    logout();
    setMobileOpen(false);
    navigate('/');
  };

  const navLinkClass = ({ isActive }) =>
    `inline-flex flex-col items-start sm:items-center justify-center px-3.5 py-2 rounded-md text-sm transition-colors min-h-[46px] ${
      isActive
        ? 'bg-maroon/10 text-maroon font-semibold border-b-2 border-maroon'
        : 'text-brown-muted hover:text-maroon hover:bg-beige/60'
    }`;

  return (
    <header className="sticky top-0 z-40 border-b border-beige-deep bg-ivory/95 no-print">
      <div className="saree-border w-full" />
      <div className="relative mx-auto flex max-w-6xl items-center justify-between px-4 py-2.5 sm:px-6">
        <KolamCornerMotif className="pointer-events-none absolute left-1 top-1 h-6 w-6 opacity-40 hidden lg:block" />
        <KolamCornerMotif className="pointer-events-none absolute right-1 top-1 h-6 w-6 -scale-x-100 opacity-40 hidden lg:block" />

        <Link to="/" className="flex items-center gap-3 group">
          <span className="flex h-11 w-11 items-center justify-center rounded-md border border-beige-deep bg-sandalwood">
            <ClayPotLogo className="h-9 w-9" />
          </span>
          <div>
            <span className="font-display text-lg font-bold tracking-tight text-maroon block leading-tight sm:text-xl">
              Andaaz Se <span className="text-beige-deep font-normal">|</span>{' '}
              <span className="font-tamil text-terracotta">பாட்டியின் கைமணம்</span>
            </span>
            <span className="text-[11px] font-medium text-brown-muted">
              Paati’s Kitchen · Traditional Recipe Heirloom
            </span>
          </div>
        </Link>

        <nav className="hidden lg:flex items-center gap-1" aria-label="Main navigation">
          <NavLink to="/" end className={navLinkClass}>
            <span className="inline-flex items-center gap-1.5 font-semibold">
              <Home className="h-3.5 w-3.5" aria-hidden="true" />
              Home
            </span>
            <span className="font-tamil text-[10px] text-terracotta leading-none">முகப்பு</span>
          </NavLink>

          <a
            href="/#collection"
            className="inline-flex flex-col items-center justify-center px-3.5 py-2 rounded-md text-sm text-brown-muted hover:text-maroon hover:bg-beige/60 transition-colors min-h-[46px]"
          >
            <span className="inline-flex items-center gap-1.5 font-semibold">
              <UtensilsCrossed className="h-3.5 w-3.5" aria-hidden="true" />
              Paati's Recipes
            </span>
            <span className="font-tamil text-[10px] text-terracotta leading-none">
              பாட்டியின் சமையல்
            </span>
          </a>

          <NavLink to="/upload" className={navLinkClass}>
            <span className="inline-flex items-center gap-1.5 font-semibold">
              <Mic className="h-3.5 w-3.5" aria-hidden="true" />
              Record Recipe
            </span>
            <span className="font-tamil text-[10px] text-terracotta leading-none">பதிவு செய்</span>
          </NavLink>

          <NavLink to="/history" className={navLinkClass}>
            <span className="inline-flex items-center gap-1.5 font-semibold">
              <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
              Recipe Diary
            </span>
            <span className="font-tamil text-[10px] text-terracotta leading-none">
              சமையல் குறிப்பேடு
            </span>
          </NavLink>

          <a
            href="/#about"
            className="inline-flex flex-col items-center justify-center px-3.5 py-2 rounded-md text-sm text-brown-muted hover:text-maroon hover:bg-beige/60 transition-colors min-h-[46px]"
          >
            <span className="inline-flex items-center gap-1.5 font-semibold">
              <Info className="h-3.5 w-3.5" aria-hidden="true" />
              About Us
            </span>
            <span className="font-tamil text-[10px] text-terracotta leading-none">எங்களைப் பற்றி</span>
          </a>

          <div className="ml-2 flex items-center gap-2 border-l border-beige-deep pl-3">
            {user ? (
              <>
                <Link
                  to="/dashboard"
                  className="inline-flex items-center gap-1.5 rounded-md border border-beige-deep bg-sandalwood px-3 py-2 text-xs font-semibold text-brown hover:bg-beige transition-colors min-h-[42px]"
                  title="Open Paati's Kitchen Workspace"
                >
                  <User className="h-3.5 w-3.5 text-maroon" aria-hidden="true" />
                  {user.name.split(' ')[0]}
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="inline-flex items-center gap-1 rounded-md border border-maroon/25 bg-ivory px-3 py-2 text-xs font-semibold text-maroon hover:bg-maroon/10 transition-colors min-h-[42px] cursor-pointer"
                >
                  <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                  Log out
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  className="inline-flex items-center rounded-md px-3.5 py-2 text-sm font-semibold text-brown hover:bg-beige transition-colors min-h-[42px]"
                >
                  Log in
                </Link>
                <Link
                  to="/signup"
                  className="inline-flex items-center rounded-md bg-maroon px-4 py-2 text-sm font-semibold text-ivory hover:bg-terracotta transition-colors min-h-[42px]"
                >
                  Join Kitchen
                </Link>
              </>
            )}
          </div>
        </nav>

        <button
          type="button"
          className="lg:hidden inline-flex items-center justify-center rounded-md border border-beige-deep bg-sandalwood p-2.5 text-brown min-h-[44px] min-w-[44px] cursor-pointer"
          aria-expanded={mobileOpen}
          aria-controls="mobile-nav"
          aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
          onClick={() => setMobileOpen((prev) => !prev)}
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {mobileOpen && (
        <nav
          id="mobile-nav"
          aria-label="Mobile navigation"
          className="lg:hidden border-t border-beige-deep bg-ivory px-4 py-4 space-y-2"
        >
          <NavLink to="/" end className={navLinkClass} onClick={() => setMobileOpen(false)}>
            <span>Home · முகப்பு</span>
          </NavLink>
          <a
            href="/#collection"
            onClick={() => setMobileOpen(false)}
            className="block rounded-md px-3.5 py-2.5 text-sm font-semibold text-brown-muted hover:bg-beige"
          >
            Paati's Recipes · பாட்டியின் சமையல்
          </a>
          <NavLink to="/upload" className={navLinkClass} onClick={() => setMobileOpen(false)}>
            <span>Record Recipe · பதிவு செய்</span>
          </NavLink>
          <NavLink to="/history" className={navLinkClass} onClick={() => setMobileOpen(false)}>
            <span>Recipe Diary · சமையல் குறிப்பேடு</span>
          </NavLink>
          <a
            href="/#about"
            onClick={() => setMobileOpen(false)}
            className="block rounded-md px-3.5 py-2.5 text-sm font-semibold text-brown-muted hover:bg-beige"
          >
            About Us · எங்களைப் பற்றி
          </a>

          <div className="pt-3 border-t border-beige-deep flex items-center justify-between gap-2">
            {user ? (
              <>
                <Link
                  to="/dashboard"
                  onClick={() => setMobileOpen(false)}
                  className="text-sm font-semibold text-maroon underline"
                >
                  Vanakkam, {user.name}
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="inline-flex items-center gap-1.5 rounded-md border border-maroon/30 bg-sandalwood px-4 py-2 text-sm font-semibold text-maroon min-h-[44px]"
                >
                  <LogOut className="h-4 w-4" aria-hidden="true" />
                  Log out
                </button>
              </>
            ) : (
              <div className="flex w-full gap-2">
                <Link
                  to="/login"
                  onClick={() => setMobileOpen(false)}
                  className="flex-1 text-center rounded-md border border-beige-deep bg-sandalwood px-4 py-2.5 text-sm font-semibold text-brown min-h-[46px]"
                >
                  Log in
                </Link>
                <Link
                  to="/signup"
                  onClick={() => setMobileOpen(false)}
                  className="flex-1 text-center rounded-md bg-maroon px-4 py-2.5 text-sm font-semibold text-ivory min-h-[46px]"
                >
                  Join Kitchen
                </Link>
              </div>
            )}
          </div>
        </nav>
      )}
    </header>
  );
}
