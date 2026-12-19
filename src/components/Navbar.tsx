import { useState } from 'react';
import { Menu, X } from 'lucide-react';
import { ArmyEmblem } from './ArmyEmblem';

export type PageId = 'home' | 'news' | 'recruitment' | 'about' | 'portal';

interface NavbarProps {
  activePage: PageId;
  onNavigate: (page: PageId) => void;
  isAuthenticated: boolean;
}

const NAV_ITEMS: Array<{ id: PageId; label: string }> = [
  { id: 'home', label: 'Home' },
  { id: 'news', label: 'News' },
  { id: 'recruitment', label: 'Recruitment' },
  { id: 'about', label: 'About' },
  { id: 'portal', label: 'Portal' },
];

export function Navbar({ activePage, onNavigate, isAuthenticated }: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleSelect = (page: PageId) => {
    onNavigate(page);
    setMobileOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-sm border-b border-[#DCE2DD] no-print">
      <div className="max-w-7xl mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single-line brand mark */}
        <button
          onClick={() => handleSelect('home')}
          className="flex items-center gap-2.5 text-[#14201A] font-display text-lg font-bold tracking-tight whitespace-nowrap shrink-0 hover:opacity-90 transition-opacity"
          aria-label="Bangladesh Army Home"
        >
          <ArmyEmblem className="w-9 h-9 shrink-0" />
          <span>Bangladesh Army</span>
        </button>

        {/* Zone 2: 5 concise single-line text links */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-[#526058]"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activePage === item.id;
            return (
              <button
                key={item.id}
                onClick={() => handleSelect(item.id)}
                className={`relative py-1 whitespace-nowrap shrink-0 transition-colors ${
                  isActive ? 'text-[#0B4F35] font-semibold' : 'hover:text-[#14201A]'
                }`}
              >
                {item.label}
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 -bottom-[21px] h-[2px] bg-[#0B4F35]"
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: 1 primary action */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            onClick={() => handleSelect('portal')}
            className="hidden md:inline-flex items-center justify-center px-4 py-2 text-sm font-medium text-white bg-[#0B4F35] hover:bg-[#083D29] transition-colors whitespace-nowrap shrink-0"
          >
            {isAuthenticated ? 'My Portal' : 'Secure Portal'}
          </button>

          <button
            onClick={() => setMobileOpen((prev) => !prev)}
            className="md:hidden p-2 text-[#14201A] hover:bg-[#EFF2EF] transition-colors"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      {mobileOpen && (
        <div className="md:hidden border-t border-[#DCE2DD] bg-white px-5 py-4">
          <nav className="flex flex-col gap-1" aria-label="Mobile navigation">
            {NAV_ITEMS.map((item) => {
              const isActive = activePage === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => handleSelect(item.id)}
                  className={`text-left px-3 py-2.5 text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-[#E8F2ED] text-[#0B4F35] font-semibold'
                      : 'text-[#14201A] hover:bg-[#F3F5F3]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
            <button
              onClick={() => handleSelect('portal')}
              className="mt-2 px-4 py-2.5 text-sm font-medium text-white bg-[#0B4F35] hover:bg-[#083D29] transition-colors text-center"
            >
              {isAuthenticated ? 'My Portal' : 'Secure Portal'}
            </button>
          </nav>
        </div>
      )}
    </header>
  );
}
