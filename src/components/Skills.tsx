import { AREAS_OF_INTEREST, SKILLS } from '../data/portfolio';

export function Skills() {
  return (
    <section
      id="skills"
      data-section="skills"
      aria-labelledby="skills-heading"
      className="flex min-h-[100dvh] items-center bg-transparent py-24 sm:py-32"
    >
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="pointer-events-auto max-w-4xl">
          <p className="font-mono text-xs tracking-wider text-teal-700 uppercase dark:text-teal-400">
            Capabilities
          </p>
          <h2
            id="skills-heading"
            data-reveal-title
            className="mt-2 font-display text-4xl font-bold tracking-tight text-slate-950 dark:text-white sm:text-6xl"
          >
            Skills &amp; Interests
          </h2>

          <div data-reveal-cards className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-2">
            <div
              data-reveal-card
              className="rounded-2xl border border-slate-200/80 bg-white/75 p-7 shadow-2xl backdrop-blur-xl transition-all duration-300 hover:border-teal-500/50 hover:shadow-[0_0_30px_rgba(20,184,166,0.15)] dark:border-white/10 dark:bg-white/[0.03] sm:p-8"
            >
              <h3 className="font-display text-xl font-bold text-slate-950 dark:text-white">
                Skills
              </h3>
              <ul data-reveal-lines className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
                {SKILLS.map((skill) => (
                  <li
                    key={skill}
                    data-reveal-line
                    className="rounded-xl border border-slate-200 bg-slate-50/80 px-4 py-3 text-sm font-medium text-slate-800 transition-all duration-300 hover:border-teal-500/50 hover:shadow-[0_0_20px_rgba(20,184,166,0.12)] dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-200"
                  >
                    {skill}
                  </li>
                ))}
              </ul>
            </div>

            <div
              data-reveal-card
              className="rounded-2xl border border-slate-200/80 bg-white/75 p-7 shadow-2xl backdrop-blur-xl transition-all duration-300 hover:border-teal-500/50 hover:shadow-[0_0_30px_rgba(20,184,166,0.15)] dark:border-white/10 dark:bg-white/[0.03] sm:p-8"
            >
              <h3 className="font-display text-xl font-bold text-slate-950 dark:text-white">
                Areas of Interest
              </h3>
              <ul data-reveal-lines className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
                {AREAS_OF_INTEREST.map((interest) => (
                  <li
                    key={interest}
                    data-reveal-line
                    className="rounded-xl border border-teal-500/25 bg-teal-50/80 px-4 py-3 font-mono text-xs font-medium text-teal-900 transition-all duration-300 hover:border-teal-500/60 hover:shadow-[0_0_20px_rgba(20,184,166,0.15)] dark:border-teal-400/25 dark:bg-teal-500/10 dark:text-teal-300"
                  >
                    {interest}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
