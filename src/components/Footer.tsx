import { ExternalLink } from 'lucide-react';
import type { LegalDocType } from './LegalModal';

interface FooterProps {
  onOpenLegal: (type: Exclude<LegalDocType, null>) => void;
  onOpenCoordinatorPortal: () => void;
}

export function Footer({ onOpenLegal, onOpenCoordinatorPortal }: FooterProps) {
  return (
    <footer className="bg-[#17324D] text-slate-200">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-14">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-10 border-b border-slate-700/70">
          <div className="md:col-span-5">
            <p className="font-display text-xl font-semibold text-white mb-2">
              LITTLE ANGELS – CHILD ADOPTION &amp; CARE
            </p>
            <p className="text-sm text-slate-300 leading-relaxed max-w-sm">
              Dedicated to child protection, ethical adoption awareness, and compassionate guidance
              for prospective families in alignment with CARA regulations.
            </p>
          </div>

          <div className="md:col-span-4">
            <h3 className="text-sm font-semibold text-white mb-3">Quick Links</h3>
            <ul className="space-y-2 text-sm">
              <li>
                <a href="#about" className="text-slate-300 hover:text-white transition-colors">
                  About Us
                </a>
              </li>
              <li>
                <a href="#adoption" className="text-slate-300 hover:text-white transition-colors">
                  Adoption Information
                </a>
              </li>
              <li>
                <a href="#register" className="text-slate-300 hover:text-white transition-colors">
                  Registration
                </a>
              </li>
              <li>
                <a href="#contact" className="text-slate-300 hover:text-white transition-colors">
                  Contact Us
                </a>
              </li>
            </ul>
          </div>

          <div className="md:col-span-3">
            <h3 className="text-sm font-semibold text-white mb-3">Policies &amp; Authority</h3>
            <ul className="space-y-2 text-sm">
              <li>
                <button
                  type="button"
                  onClick={() => onOpenLegal('privacy')}
                  className="text-slate-300 hover:text-white transition-colors cursor-pointer"
                >
                  Privacy Policy
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onOpenLegal('terms')}
                  className="text-slate-300 hover:text-white transition-colors cursor-pointer"
                >
                  Terms and Conditions
                </button>
              </li>
              <li>
                <a
                  href="https://cara.wcd.gov.in"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-[#A9D6F5] hover:text-white transition-colors font-medium"
                >
                  CARA Official Website
                  <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                </a>
              </li>
              <li>
                <button
                  type="button"
                  onClick={onOpenCoordinatorPortal}
                  className="text-slate-400 hover:text-white transition-colors text-xs pt-1 cursor-pointer"
                >
                  Coordinator Portal
                </button>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-400">
          <p>© {new Date().getFullYear()} LITTLE ANGELS – CHILD ADOPTION &amp; CARE. All rights reserved.</p>
          <p>Child welfare first · Initial guidance enquiries only</p>
        </div>
      </div>
    </footer>
  );
}
