import { ArmyEmblem } from './ArmyEmblem';
import { PageId } from './Navbar';

interface FooterProps {
  onNavigate: (page: PageId) => void;
}

export function Footer({ onNavigate }: FooterProps) {
  const go = (page: PageId) => {
    onNavigate(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="bg-[#102019] text-[#D7E0DA] border-t border-[#1F352B] mt-12 no-print">
      <div className="max-w-7xl mx-auto px-5 sm:px-8 py-14 grid grid-cols-1 md:grid-cols-12 gap-10">
        <div className="md:col-span-5 space-y-3">
          <div className="flex items-center gap-3">
            <ArmyEmblem className="w-11 h-11 shrink-0" />
            <div>
              <div className="font-display text-xl font-bold text-white leading-tight">
                Bangladesh Army
              </div>
              <div className="font-bengali text-xs text-[#E6C97A]">বাংলাদেশ সেনাবাহিনী</div>
            </div>
          </div>
          <p className="text-sm text-[#B7C4BC] max-w-sm leading-relaxed">
            In War, In Peace, We are Everywhere for our Country. Dedicated to defending national
            sovereignty, supporting disaster relief, and serving global peace.
          </p>
        </div>

        <div className="md:col-span-3 space-y-3">
          <h3 className="text-xs font-semibold text-white">Navigation</h3>
          <ul className="space-y-2 text-sm text-[#B7C4BC]">
            <li>
              <button onClick={() => go('home')} className="hover:text-white transition-colors">
                Home
              </button>
            </li>
            <li>
              <button onClick={() => go('news')} className="hover:text-white transition-colors">
                News Updates
              </button>
            </li>
            <li>
              <button
                onClick={() => go('recruitment')}
                className="hover:text-white transition-colors"
              >
                Recruitment & Intakes
              </button>
            </li>
            <li>
              <button onClick={() => go('about')} className="hover:text-white transition-colors">
                Heritage & Cantonments
              </button>
            </li>
            <li>
              <button onClick={() => go('portal')} className="hover:text-white transition-colors">
                Secure Portal
              </button>
            </li>
          </ul>
        </div>

        <div className="md:col-span-4 space-y-3">
          <h3 className="text-xs font-semibold text-white">Headquarters & Notice</h3>
          <p className="text-sm text-[#B7C4BC] leading-relaxed">
            Army Headquarters, Dhaka Cantonment
            <br />
            Dhaka-1206, People’s Republic of Bangladesh
          </p>
          <p className="text-xs text-[#8E9E95] leading-relaxed pt-2">
            Informational web application demonstration. Official recruitment circulars and public
            notices are governed exclusively by authorized defense authorities.
          </p>
        </div>
      </div>

      <div className="border-t border-[#1F352B]">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 py-5 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-[#8E9E95]">
          <span>© 2026 Bangladesh Army Informational Portal</span>
          <span>Serving Bangladesh Since 1971</span>
        </div>
      </div>
    </footer>
  );
}
