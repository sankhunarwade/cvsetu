import { getContactItems, getFontClass, getInitials, getSpacingTokens, hasItems } from './templateHelpers';

function GrayBarHeading({ children }) {
  return (
    <h2 className="px-2.5 py-1 bg-neutral-200/80 text-[9.5px] font-bold uppercase tracking-wider text-neutral-900 mb-2">
      {children}
    </h2>
  );
}

/**
 * Image 3: Monogram Box Split (Free)
 * Boxed initials top-left, gray-pill section headers, left sidebar with dark progress bars.
 */
export default function MonogramBoxSplit({ resume, accentColor, fontFamily, spacing }) {
  const { personal, summary, experience, education, projects, skills, certifications, languages, customSection } = resume;
  const s = getSpacingTokens(spacing);
  const fontClass = getFontClass(fontFamily);
  const contacts = getContactItems(personal);
  const initials = getInitials(personal.fullName);

  return (
    <div className={`a4-sheet ${s.pagePad} ${fontClass} text-neutral-900`}>
      <div className="grid grid-cols-12 gap-6">
        {/* Left Sidebar (4 cols) */}
        <aside className="col-span-4 space-y-4">
          <div className="w-24 h-20 border-2 border-neutral-900 flex items-center justify-center text-[26px] font-normal tracking-widest text-neutral-900">
            {initials}
          </div>

          {contacts.length > 0 && (
            <div>
              <GrayBarHeading>Details</GrayBarHeading>
              <ul className="space-y-1 text-[9px] text-neutral-700 break-words">
                {contacts.map((c) => (
                  <li key={c.key}>{c.label}</li>
                ))}
              </ul>
            </div>
          )}

          {hasItems(skills) && (
            <div>
              <GrayBarHeading>Skills</GrayBarHeading>
              <div className="space-y-2">
                {skills.slice(0, 8).map((sk, i) => {
                  const pct = Math.max(55, 95 - i * 6);
                  return (
                    <div key={i}>
                      <p className="text-[9px] font-medium text-neutral-800 mb-0.5">{sk}</p>
                      <div className="w-full h-1.5 bg-neutral-200">
                        <div className="h-full" style={{ width: `${pct}%`, backgroundColor: accentColor }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {hasItems(languages) && (
            <div>
              <GrayBarHeading>Languages</GrayBarHeading>
              <div className="space-y-1.5">
                {languages.map((l, i) => (
                  <div key={i}>
                    <p className="text-[9px] text-neutral-800 mb-0.5">{l}</p>
                    <div className="w-full h-1.5 bg-neutral-200">
                      <div className="h-full bg-neutral-800" style={{ width: `${90 - i * 12}%` }} />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </aside>

        {/* Right Main Column (8 cols) */}
        <main className={`col-span-8 ${s.sectionGap}`}>
          <header className="pb-2">
            <h1 className="text-[23px] font-bold uppercase tracking-wide text-neutral-950 leading-tight">
              {personal.fullName || 'Your Name'}
            </h1>
            {personal.jobTitle && (
              <p className="text-[12px] font-medium mt-0.5" style={{ color: accentColor }}>
                {personal.jobTitle}
              </p>
            )}
          </header>

          {summary?.trim() && (
            <section>
              <GrayBarHeading>Summary</GrayBarHeading>
              <p className={`${s.bodyText} text-neutral-700`}>{summary}</p>
            </section>
          )}

          {hasItems(experience) && (
            <section>
              <GrayBarHeading>Employment History</GrayBarHeading>
              <div className={s.itemGap}>
                {experience.map((exp) => (
                  <div key={exp.id} className="print-avoid-break">
                    <h3 className="text-[10.5px] font-bold text-neutral-950">
                      {exp.role}
                      {exp.company ? `, ${exp.company}` : ''}
                    </h3>
                    <p className="text-[9px] text-neutral-500">
                      {[exp.startDate, exp.current ? 'Present' : exp.endDate].filter(Boolean).join(' – ')}
                      {exp.location ? ` · ${exp.location}` : ''}
                    </p>
                    {hasItems(exp.bullets?.filter((b) => b.trim())) && (
                      <ul className={`list-disc pl-4 mt-1 ${s.bulletGap} ${s.bodyText} text-neutral-700`}>
                        {exp.bullets.filter((b) => b.trim()).map((b, i) => (
                          <li key={i}>{b}</li>
                        ))}
                      </ul>
                    )}
                  </div>
                ))}
              </div>
            </section>
          )}

          {hasItems(education) && (
            <section className="print-avoid-break">
              <GrayBarHeading>Education</GrayBarHeading>
              <div className="space-y-1.5">
                {education.map((edu) => (
                  <div key={edu.id}>
                    <p className="text-[10.5px] font-bold text-neutral-900">
                      {edu.school}, {edu.degree}
                    </p>
                    <p className="text-[9px] text-neutral-500">
                      {[edu.startDate, edu.endDate].filter(Boolean).join(' – ')}
                    </p>
                  </div>
                ))}
              </div>
            </section>
          )}

          {(hasItems(projects) || hasItems(certifications) || hasItems(customSection?.items)) && (
            <section className="print-avoid-break">
              <GrayBarHeading>Certificates &amp; Projects</GrayBarHeading>
              <div className={`${s.bodyText} text-neutral-700 space-y-1`}>
                {certifications.map((c) => (
                  <p key={c.id}>
                    {c.name} {c.year ? `(${c.year})` : ''}
                  </p>
                ))}
                {projects.map((p) => (
                  <p key={p.id}>
                    <span className="font-semibold text-neutral-900">{p.name}:</span> {p.description}
                  </p>
                ))}
                {customSection?.items?.map((item) => (
                  <p key={item.id}>{item.title}</p>
                ))}
              </div>
            </section>
          )}
        </main>
      </div>
    </div>
  );
}
