import { EXPERIENCE } from '../data/portfolio';

export function Experience() {
  const item = EXPERIENCE[0];

  return (
    <section
      id="experience"
      data-section="experience"
      aria-labelledby="experience-heading"
      className="flex min-h-[100dvh] items-center bg-transparent py-24 sm:py-32"
    >
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="pointer-events-auto max-w-3xl">
          <p className="font-mono text-xs tracking-wider text-teal-700 uppercase dark:text-teal-400">
            Internship
          </p>
          <h2
            id="experience-heading"
            data-reveal-title
            className="mt-2 font-display text-4xl font-bold tracking-tight text-slate-950 dark:text-white sm:text-6xl"
          >
            Experience
          </h2>

          <div data-reveal-cards className="mt-8">
            <article
              data-reveal-card
              className="rounded-2xl border border-slate-200/80 border-l-2 border-l-teal-500 bg-white/75 p-7 shadow-2xl backdrop-blur-xl transition-all duration-300 hover:border-teal-500/50 hover:shadow-[0_0_30px_rgba(20,184,166,0.15)] dark:border-white/10 dark:border-l-[#00FFA3] dark:bg-white/[0.03] sm:p-9"
            >
              <div className="flex flex-col justify-between gap-2 border-b border-slate-200/80 pb-5 dark:border-white/10 sm:flex-row sm:items-baseline">
                <div>
                  <h3 className="font-display text-2xl font-bold text-slate-950 dark:text-white">
                    {item.company}
                  </h3>
                  <p className="mt-1 font-mono text-sm text-teal-700 dark:text-teal-400">
                    {item.role}
                  </p>
                </div>
              </div>

              <ul data-reveal-lines className="mt-6 space-y-4">
                {item.bullets.map((bullet) => (
                  <li
                    key={bullet}
                    data-reveal-line
                    className="flex items-start gap-3 text-base leading-relaxed text-slate-700 dark:text-slate-300 md:text-lg"
                  >
                    <span
                      className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-teal-500 dark:bg-[#00FFA3]"
                      aria-hidden="true"
                    />
                    <span>{bullet}</span>
                  </li>
                ))}
              </ul>
            </article>
          </div>
        </div>
      </div>
    </section>
  );
}
