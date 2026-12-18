import ProfileAvatar from './ProfileAvatar';
import { getFontClass, getSpacingTokens, hasItems } from './templateHelpers';

function Dots({ count = 4 }) {
  return (
    <div className="flex gap-1 mt-0.5">
      {[1, 2, 3, 4, 5].map((n) => (
        <span
          key={n}
          className="w-2 h-2 rounded-full border border-neutral-900"
          style={{ backgroundColor: n <= count ? '#171717' : 'transparent' }}
        />
      ))}
    </div>
  );
}

/**
 * Image 5: Retro Playful Card (Pro)
 * Warm cream background, rounded-square portrait, bold display name, dot-rating skill/language meters, and pill interest bar.
 */
export default function RetroPlayfulCard({ resume, accentColor, fontFamily, spacing }) {
  const { personal, summary, experience, education, projects, skills, certifications, languages, customSection } = resume;
  const s = getSpacingTokens(spacing);
  const fontClass = getFontClass(fontFamily);

  return (
    <div className={`a4-sheet ${s.pagePad} ${fontClass} text-neutral-900`} style={{ backgroundColor: '#faf7f2' }}>
      <div className="border-2 border-neutral-900 rounded-2xl p-[8mm] min-h-[268mm] flex flex-col justify-between">
        <div>
          {/* Top Header */}
          <header className="grid grid-cols-12 gap-4 items-center pb-4 mb-4 border-b-2 border-neutral-900">
            <div className="col-span-4 flex justify-center">
              <ProfileAvatar
                personal={personal}
                accentColor={accentColor}
                defaultShape="rounded"
                sizeClass="w-24 h-24"
                className="border-2 border-neutral-900"
              />
            </div>
            <div className="col-span-8">
              <p className="text-[12px] font-bold" style={{ color: accentColor }}>
                Hi, I’m
              </p>
              <h1 className="text-[26px] font-black tracking-tight text-neutral-950 leading-none mt-0.5">
                {personal.fullName || 'Your Name'}
              </h1>
              {personal.jobTitle && (
                <span className="inline-block mt-2 px-3 py-0.5 rounded-full border border-neutral-900 bg-white text-[9.5px] font-bold">
                  {personal.jobTitle}
                </span>
              )}
              <p className="text-[9px] text-neutral-600 mt-2">
                {[personal.email, personal.phone, personal.location].filter(Boolean).join(' · ')}
              </p>
            </div>
          </header>

          {summary?.trim() && (
            <p className={`${s.bodyText} text-neutral-700 mb-4 pb-3 border-b border-neutral-300`}>{summary}</p>
          )}

          <div className="grid grid-cols-12 gap-5">
            {/* Left Column: Languages & Education */}
            <div className="col-span-5 space-y-4">
              {hasItems(languages) && (
                <section>
                  <h2 className="text-[11px] font-extrabold mb-1.5" style={{ color: accentColor }}>
                    Languages
                  </h2>
                  <div className="space-y-1.5">
                    {languages.map((l, i) => (
                      <div key={i}>
                        <p className="text-[9.5px] font-bold text-neutral-900">{l}</p>
                        <Dots count={Math.max(3, 5 - i)} />
                      </div>
                    ))}
                  </div>
                </section>
              )}

              {hasItems(education) && (
                <section>
                  <h2 className="text-[11px] font-extrabold mb-1.5" style={{ color: accentColor }}>
                    Education
                  </h2>
                  <div className="space-y-2">
                    {education.map((edu) => (
                      <div key={edu.id} className="text-[9.5px]">
                        <p className="font-bold text-neutral-950">{edu.degree}</p>
                        <p className="text-neutral-700">{edu.school}</p>
                        <p className="text-[8.5px] text-neutral-500">
                          {[edu.startDate, edu.endDate].filter(Boolean).join(' – ')}
                        </p>
                      </div>
                    ))}
                  </div>
                </section>
              )}

              {hasItems(certifications) && (
                <section>
                  <h2 className="text-[11px] font-extrabold mb-1.5" style={{ color: accentColor }}>
                    Certifications
                  </h2>
                  <div className="space-y-1 text-[9px] text-neutral-700">
                    {certifications.map((c) => (
                      <p key={c.id}>• {c.name}</p>
                    ))}
                  </div>
                </section>
              )}
            </div>

            {/* Right Column: Skills & Experience */}
            <div className="col-span-7 space-y-4">
              {hasItems(skills) && (
                <section>
                  <h2 className="text-[11px] font-extrabold mb-1.5" style={{ color: accentColor }}>
                    Skills
                  </h2>
                  <div className="grid grid-cols-2 gap-2">
                    {skills.slice(0, 6).map((sk, i) => (
                      <div key={i}>
                        <p className="text-[9.5px] font-bold text-neutral-900 truncate">{sk}</p>
                        <Dots count={i < 3 ? 5 : 4} />
                      </div>
                    ))}
                  </div>
                </section>
              )}

              {hasItems(experience) && (
                <section>
                  <h2 className="text-[11px] font-extrabold mb-1.5" style={{ color: accentColor }}>
                    Experiences
                  </h2>
                  <div className="space-y-2.5">
                    {experience.map((exp) => (
                      <div key={exp.id} className="print-avoid-break">
                        <div className="flex justify-between text-[10px] font-bold text-neutral-950">
                          <span>{exp.role}</span>
                          <span className="text-[8.5px] font-normal text-neutral-500">
                            {[exp.startDate, exp.current ? 'Present' : exp.endDate].filter(Boolean).join('–')}
                          </span>
                        </div>
                        <p className="text-[9px] font-medium text-neutral-600">{exp.company}</p>
                        {hasItems(exp.bullets?.filter((b) => b.trim())) && (
                          <ul className="list-disc pl-3.5 mt-0.5 space-y-0.5 text-[9px] text-neutral-700">
                            {exp.bullets.filter((b) => b.trim()).slice(0, 2).map((b, i) => (
                              <li key={i}>{b}</li>
                            ))}
                          </ul>
                        )}
                      </div>
                    ))}
                  </div>
                </section>
              )}

              {hasItems(projects) && (
                <section>
                  <h2 className="text-[11px] font-extrabold mb-1" style={{ color: accentColor }}>
                    Projects
                  </h2>
                  <div className="space-y-1 text-[9.5px] text-neutral-700">
                    {projects.map((p) => (
                      <p key={p.id}>
                        <span className="font-bold text-neutral-900">{p.name}:</span> {p.description}
                      </p>
                    ))}
                  </div>
                </section>
              )}
            </div>
          </div>
        </div>

        {/* Bottom Pill Bar */}
        <footer className="mt-4 pt-3 border-t-2 border-neutral-900 flex items-center justify-between gap-2 text-[9px]">
          <span
            className="px-3 py-1 rounded-full text-white font-bold"
            style={{ backgroundColor: accentColor }}
          >
            {customSection?.title || 'Highlights'}
          </span>
          <span className="text-neutral-700 font-medium truncate">
            {customSection?.items?.[0]?.title || [personal.website, personal.linkedin, personal.github].filter(Boolean).join(' · ') || 'Available for new opportunities'}
          </span>
        </footer>
      </div>
    </div>
  );
}
