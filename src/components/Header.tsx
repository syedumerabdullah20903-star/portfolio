import { Check, Menu, X } from 'lucide-react';
import { useState } from 'react';
import { FaGithub, FaLinkedin } from 'react-icons/fa';
import { NAV_ITEMS, PROFILE } from '../data/portfolio';
import type { PortfolioTheme, VisitedSections } from '../hooks/useLocalStorage';
import { MagneticButton } from './MagneticButton';
import { ThemeToggle } from './ThemeToggle';

interface HeaderProps {
  theme: PortfolioTheme;
  onToggleTheme: () => void;
  visited: VisitedSections;
}

export function Header({ theme, onToggleTheme, visited }: HeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleNavClick = () => {
    setMobileMenuOpen(false);
  };

  return (
    <header className="fixed inset-x-0 top-0 z-50 border-b border-slate-200/80 bg-[#F8FAFC]/80 backdrop-blur-xl transition-colors duration-300 dark:border-white/10 dark:bg-[#050505]/75">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:gap-8 lg:px-8">
        {/* Left: Brand Wordmark */}
        <a
          href="#hero"
          className="font-display text-base font-bold tracking-tight text-slate-950 transition-colors duration-300 hover:text-teal-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-400 dark:text-white dark:hover:text-[#00FFA3] sm:text-lg whitespace-nowrap shrink-0"
        >
          {PROFILE.name}
        </a>

        {/* Center: Nav Links with Visited Checkmark */}
        <nav aria-label="Primary navigation" className="hidden md:flex items-center gap-6">
          {NAV_ITEMS.map((item) => {
            const isVisited = Boolean(visited[item.id]);
            return (
              <a
                key={item.id}
                href={`#${item.id}`}
                className="group inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 transition-colors duration-300 hover:text-slate-950 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-teal-400 dark:text-[#8892B0] dark:hover:text-white whitespace-nowrap shrink-0"
              >
                <span className="border-b border-transparent pb-0.5 transition-colors duration-300 group-hover:border-teal-600 dark:group-hover:border-[#00FFA3]">
                  {item.label}
                </span>
                {isVisited && (
                  <Check
                    className="h-3 w-3 text-teal-600 dark:text-[#00FFA3]"
                    aria-label={`${item.label} visited`}
                  />
                )}
              </a>
            );
          })}
        </nav>

        {/* Right: Theme Toggle & Social Icons */}
        <div className="flex items-center gap-3 shrink-0">
          <div className="hidden sm:flex items-center gap-3">
            <MagneticButton strength={0.35}>
              <a
                href={PROFILE.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Syed Umer Abdullah LinkedIn Profile"
                className="inline-flex h-9 w-9 items-center justify-center rounded-full text-slate-500 transition-colors duration-300 hover:text-teal-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-400 dark:text-slate-400 dark:hover:text-[#00FFA3]"
              >
                <FaLinkedin className="h-5 w-5" aria-hidden="true" />
              </a>
            </MagneticButton>

            <MagneticButton strength={0.35}>
              <a
                href={PROFILE.github}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Syed Umer Abdullah GitHub Profile"
                className="inline-flex h-9 w-9 items-center justify-center rounded-full text-slate-500 transition-colors duration-300 hover:text-teal-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-400 dark:text-slate-400 dark:hover:text-[#00FFA3]"
              >
                <FaGithub className="h-5 w-5" aria-hidden="true" />
              </a>
            </MagneticButton>
          </div>

          <ThemeToggle theme={theme} onToggle={onToggleTheme} />

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-navigation"
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-slate-300 bg-white/80 text-slate-800 transition-colors duration-300 hover:border-teal-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-400 dark:border-white/10 dark:bg-white/[0.04] dark:text-white dark:hover:border-teal-400 md:hidden cursor-pointer"
          >
            {mobileMenuOpen ? (
              <X className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Menu className="h-4 w-4" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <nav
          id="mobile-navigation"
          aria-label="Mobile navigation"
          className="border-t border-slate-200/80 bg-[#F8FAFC]/95 px-4 py-3 backdrop-blur-xl dark:border-white/10 dark:bg-[#050505]/95 md:hidden"
        >
          <ul className="flex flex-col gap-1">
            {NAV_ITEMS.map((item) => {
              const isVisited = Boolean(visited[item.id]);
              return (
                <li key={item.id}>
                  <a
                    href={`#${item.id}`}
                    onClick={handleNavClick}
                    className="flex min-h-[44px] items-center justify-between rounded-lg px-3 text-sm font-medium text-slate-700 transition-colors duration-200 hover:bg-slate-200/70 hover:text-slate-950 dark:text-slate-200 dark:hover:bg-white/5 dark:hover:text-[#00FFA3]"
                  >
                    <span>{item.label}</span>
                    {isVisited && (
                      <Check
                        className="h-3.5 w-3.5 text-teal-600 dark:text-[#00FFA3]"
                        aria-label={`${item.label} visited`}
                      />
                    )}
                  </a>
                </li>
              );
            })}
          </ul>
          <div className="mt-3 flex items-center gap-3 border-t border-slate-200/80 pt-3 dark:border-white/10 sm:hidden">
            <a
              href={PROFILE.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Syed Umer Abdullah LinkedIn Profile"
              className="inline-flex min-h-[40px] items-center gap-2 rounded-lg px-3 text-sm font-medium text-slate-600 transition-colors duration-300 hover:text-teal-600 dark:text-slate-400 dark:hover:text-[#00FFA3]"
            >
              <FaLinkedin className="h-5 w-5" aria-hidden="true" />
              <span>LinkedIn</span>
            </a>
            <a
              href={PROFILE.github}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Syed Umer Abdullah GitHub Profile"
              className="inline-flex min-h-[40px] items-center gap-2 rounded-lg px-3 text-sm font-medium text-slate-600 transition-colors duration-300 hover:text-teal-600 dark:text-slate-400 dark:hover:text-[#00FFA3]"
            >
              <FaGithub className="h-5 w-5" aria-hidden="true" />
              <span>GitHub</span>
            </a>
          </div>
        </nav>
      )}
    </header>
  );
}
