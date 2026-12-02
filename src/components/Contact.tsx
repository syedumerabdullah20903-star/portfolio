import { ArrowUpRight, Check, Copy, Mail, MapPin, Phone } from 'lucide-react';
import { useRef, useState } from 'react';
import { FaGithub, FaLinkedin } from 'react-icons/fa';
import { PROFILE } from '../data/portfolio';
import { useMagneticButton } from '../hooks/useScrollAnimations';
import { MagneticButton } from './MagneticButton';

type ContactFieldId = 'email' | 'phone' | 'location';

export function Contact() {
  const [copiedId, setCopiedId] = useState<ContactFieldId | null>(null);
  const emailLinkRef = useRef<HTMLAnchorElement>(null);
  const phoneLinkRef = useRef<HTMLAnchorElement>(null);

  useMagneticButton(emailLinkRef, undefined, 0.16, 0.16);
  useMagneticButton(phoneLinkRef, undefined, 0.18, 0.18);

  const handleCopy = async (id: ContactFieldId, value: string) => {
    try {
      if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(value);
      } else if (typeof document !== 'undefined') {
        const textarea = document.createElement('textarea');
        textarea.value = value;
        textarea.setAttribute('readonly', '');
        textarea.style.position = 'absolute';
        textarea.style.left = '-9999px';
        document.body.appendChild(textarea);
        textarea.select();
        document.execCommand('copy');
        document.body.removeChild(textarea);
      }
      setCopiedId(id);
      window.setTimeout(() => {
        setCopiedId((current) => (current === id ? null : current));
      }, 2000);
    } catch {
      // Ignore clipboard permission denials gracefully.
    }
  };

  return (
    <section
      id="contact"
      data-section="contact"
      aria-labelledby="contact-heading"
      className="flex min-h-[85dvh] items-center bg-transparent py-24 sm:py-32"
    >
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="pointer-events-auto">
          <p className="font-mono text-xs tracking-wider text-teal-700 uppercase dark:text-teal-400">
            Get In Touch
          </p>
          <h2
            id="contact-heading"
            data-reveal-title
            className="mt-2 font-display text-4xl font-bold tracking-tight text-slate-950 dark:text-white sm:text-6xl"
          >
            Contact
          </h2>

          <div data-reveal-cards className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-12">
            {/* Email Card */}
            <div
              data-reveal-card
              className="group flex flex-col justify-between gap-6 rounded-2xl border border-slate-200/80 bg-white/75 p-7 shadow-2xl backdrop-blur-xl transition-all duration-300 hover:border-teal-500/50 hover:shadow-[0_0_30px_rgba(20,184,166,0.15)] dark:border-white/10 dark:bg-white/[0.03] lg:col-span-5"
            >
              <div>
                <div className="flex items-center gap-2 font-mono text-xs text-teal-700 dark:text-teal-400">
                  <Mail className="h-4 w-4" aria-hidden="true" />
                  <span>Email</span>
                </div>
                <a
                  ref={emailLinkRef}
                  href={`mailto:${PROFILE.email}`}
                  className="mt-3 inline-flex items-center gap-2 break-all font-display text-lg font-bold text-slate-950 transition-colors duration-300 hover:text-teal-700 dark:text-white dark:hover:text-[#00FFA3] sm:text-xl"
                >
                  <span>{PROFILE.email}</span>
                  <ArrowUpRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                </a>
              </div>

              <div>
                <button
                  type="button"
                  onClick={() => void handleCopy('email', PROFILE.email)}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-slate-300 bg-slate-50 px-4 py-2 text-xs font-medium text-slate-800 transition-all duration-300 hover:border-teal-500 hover:text-teal-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-400 dark:border-white/20 dark:bg-white/[0.03] dark:text-white dark:hover:bg-white/10 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {copiedId === 'email' ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-teal-600 dark:text-[#00FFA3]" aria-hidden="true" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Copy Email</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Phone Card */}
            <div
              data-reveal-card
              className="group flex flex-col justify-between gap-6 rounded-2xl border border-slate-200/80 bg-white/75 p-7 shadow-2xl backdrop-blur-xl transition-all duration-300 hover:border-teal-500/50 hover:shadow-[0_0_30px_rgba(20,184,166,0.15)] dark:border-white/10 dark:bg-white/[0.03] lg:col-span-4"
            >
              <div>
                <div className="flex items-center gap-2 font-mono text-xs text-teal-700 dark:text-teal-400">
                  <Phone className="h-4 w-4" aria-hidden="true" />
                  <span>Phone</span>
                </div>
                <a
                  ref={phoneLinkRef}
                  href={`tel:${PROFILE.phone}`}
                  className="mt-3 inline-flex min-h-[44px] items-center gap-2 font-display text-xl font-bold tabular-nums text-slate-950 transition-colors duration-300 hover:text-teal-700 dark:text-white dark:hover:text-[#00FFA3] sm:text-2xl"
                >
                  <span>{PROFILE.phone}</span>
                  <ArrowUpRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                </a>
              </div>

              <div>
                <button
                  type="button"
                  onClick={() => void handleCopy('phone', PROFILE.phone)}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-slate-300 bg-slate-50 px-4 py-2 text-xs font-medium text-slate-800 transition-all duration-300 hover:border-teal-500 hover:text-teal-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-400 dark:border-white/20 dark:bg-white/[0.03] dark:text-white dark:hover:bg-white/10 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {copiedId === 'phone' ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-teal-600 dark:text-[#00FFA3]" aria-hidden="true" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Copy Phone</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Location Card */}
            <div
              data-reveal-card
              className="group flex flex-col justify-between gap-6 rounded-2xl border border-slate-200/80 bg-white/75 p-7 shadow-2xl backdrop-blur-xl transition-all duration-300 hover:border-teal-500/50 hover:shadow-[0_0_30px_rgba(20,184,166,0.15)] dark:border-white/10 dark:bg-white/[0.03] lg:col-span-3"
            >
              <div>
                <div className="flex items-center gap-2 font-mono text-xs text-teal-700 dark:text-teal-400">
                  <MapPin className="h-4 w-4" aria-hidden="true" />
                  <span>Location</span>
                </div>
                <p className="mt-3 font-display text-lg font-bold text-slate-950 dark:text-white sm:text-xl">
                  {PROFILE.location}
                </p>
              </div>

              <div>
                <button
                  type="button"
                  onClick={() => void handleCopy('location', PROFILE.location)}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-slate-300 bg-slate-50 px-4 py-2 text-xs font-medium text-slate-800 transition-all duration-300 hover:border-teal-500 hover:text-teal-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-400 dark:border-white/20 dark:bg-white/[0.03] dark:text-white dark:hover:bg-white/10 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {copiedId === 'location' ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-teal-600 dark:text-[#00FFA3]" aria-hidden="true" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Copy Location</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>

          {/* "Let's Connect" Social Dock with Magnetic Hover */}
          <div data-reveal-lines className="mt-12 flex flex-col items-start gap-4 sm:flex-row sm:items-center sm:justify-between">
            <p
              data-reveal-line
              className="font-mono text-xs tracking-widest text-slate-500 uppercase dark:text-slate-400"
            >
              Let&apos;s Connect
            </p>

            <div data-reveal-line className="flex items-center gap-4">
              <MagneticButton strength={0.4}>
                <a
                  href={PROFILE.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Connect with Syed Umer Abdullah on LinkedIn"
                  className="flex items-center justify-center rounded-full border border-slate-200/80 bg-white/75 p-4 text-2xl text-slate-700 backdrop-blur-md transition-all duration-300 hover:-translate-y-1 hover:border-teal-400/50 hover:text-teal-600 hover:shadow-[0_0_30px_rgba(20,184,166,0.4)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-teal-400 dark:border-white/10 dark:bg-white/5 dark:text-slate-200 dark:hover:text-[#00FFA3]"
                >
                  <FaLinkedin className="h-6 w-6" aria-hidden="true" />
                </a>
              </MagneticButton>

              <MagneticButton strength={0.4}>
                <a
                  href={PROFILE.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="View Syed Umer Abdullah on GitHub"
                  className="flex items-center justify-center rounded-full border border-slate-200/80 bg-white/75 p-4 text-2xl text-slate-700 backdrop-blur-md transition-all duration-300 hover:-translate-y-1 hover:border-teal-400/50 hover:text-teal-600 hover:shadow-[0_0_30px_rgba(20,184,166,0.4)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-teal-400 dark:border-white/10 dark:bg-white/5 dark:text-slate-200 dark:hover:text-[#00FFA3]"
                >
                  <FaGithub className="h-6 w-6" aria-hidden="true" />
                </a>
              </MagneticButton>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
