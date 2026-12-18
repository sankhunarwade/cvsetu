import { getContactItems, getFontClass, getSpacingTokens, hasItems } from './templateHelpers';

function TwoColHeading({ children, headingText, accentColor }) {
  return (
    <h2
      className={`${headingText} font-extrabold uppercase tracking-[0.12em] pb-1 mb-2 border-b-[1.5px]`}
      style={{ color: accentColor, borderColor: accentColor }}
    >
      {children}
    </h2>
  );
}

/**
 * Free Template: Compact Two-Column ATS
 * Balanced 50/50 split for Experience & Projects/Education with crisp dividers.
 */
export default function CompactTwoColumnATS({ resume, accentColor, fontFamily, spacing }) {
  const { personal, summary, experience, education, projects, skills, certifications, languages, customSection } = resume;
  const s = getSpacingTokens(spacing);
  const fontClass = getFontClass(fontFamily);
  const contacts = getContactItems(personal);

  return (
    <div className={`a4-sheet p-[11mm] ${fontClass} text-slate-900`}>
      <header className="pb-3 mb-3.5 border-b border-slate-300 flex flex-wrap items-baseline justify-between gap-2">
        <div>
          <h1 className="text-[21px] font-extrabold tracking-tight text-slate-950 leading-none">
            {personal.fullName || 'Your Name'}
          </h1>
          {personal.jobTitle && (
            <p className="text-[11.5px] font-semibold mt-1" style={{ color: accentColor }}>
              {personal.jobTitle}
            </p>
          )}
        </div>
        {contacts.length > 0 && (
          <p className="text-[9px] text-slate-600">{contacts.slice(0, 4).map((c) => c.label).join(' · ')}</p>
        )}
      </header>

      {summary?.trim() && (
        <section className="mb-3.5">
          <TwoColHeading headingText={s.headingText} accentColor={accentColor}>
            Profile
          </TwoColHeading>
          <p className="text-[10px] leading-[1.42] text-slate-700">{summary}</p>
        </section>
      )}

      <div className="grid grid-cols-2 gap-5">
        <div className="space-y-3.5">
          {hasItems(experience) && (
            <section>
              <TwoColHeading headingText={s.headingText} accentColor={accentColor}>
                Experience
              </TwoColHeading>
              <div className="space-y-2.5">
                {experience.map((exp) => (
                  <div key={exp.id} className="print-avoid-break">
                    <h3 className="text-[10.5px] font-bold text-slate-950">{exp.role}</h3>
                    <p className="text-[9px] font-semibold text-slate-600">
                      {exp.company} · {[exp.startDate, exp.current ? 'Present' : exp.endDate].filter(Boolean).join('–')}
                    </p>
                    {hasItems(exp.bullets?.filter((b) => b.trim())) && (
                      <ul className="list-disc pl-3.5 mt-1 space-y-0.5 text-[9.5px] leading-[1.38] text-slate-700">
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
        </div>

        <div className="space-y-3.5">
          {hasItems(projects) && (
            <section>
              <TwoColHeading headingText={s.headingText} accentColor={accentColor}>
                Projects
              </TwoColHeading>
              <div className="space-y-2">
                {projects.map((proj) => (
                  <div key={proj.id} className="print-avoid-break">
                    <h3 className="text-[10.5px] font-bold text-slate-900">{proj.name}</h3>
                    {proj.tech && <p className="text-[8.5px] text-slate-500">{proj.tech}</p>}
                    {proj.description && <p className="text-[9.5px] leading-[1.38] text-slate-700">{proj.description}</p>}
                  </div>
                ))}
              </div>
            </section>
          )}

          {hasItems(education) && (
            <section className="print-avoid-break">
              <TwoColHeading headingText={s.headingText} accentColor={accentColor}>
                Education
              </TwoColHeading>
              <div className="space-y-1.5">
                {education.map((edu) => (
                  <div key={edu.id}>
                    <p className="text-[10px] font-bold text-slate-900">{edu.degree}</p>
                    <p className="text-[9px] text-slate-600">
                      {edu.school} ({[edu.startDate, edu.endDate].filter(Boolean).join('–')})
                    </p>
                  </div>
                ))}
              </div>
            </section>
          )}

          {hasItems(skills) && (
            <section className="print-avoid-break">
              <TwoColHeading headingText={s.headingText} accentColor={accentColor}>
                Skills
              </TwoColHeading>
              <p className="text-[9.5px] leading-[1.42] text-slate-700">{skills.join(' · ')}</p>
            </section>
          )}

          {(hasItems(certifications) || hasItems(languages) || hasItems(customSection?.items)) && (
            <section className="print-avoid-break">
              <TwoColHeading headingText={s.headingText} accentColor={accentColor}>
                Additional
              </TwoColHeading>
              <div className="text-[9.5px] text-slate-700 space-y-0.5">
                {certifications.map((c) => (
                  <p key={c.id}>
                    <span className="font-semibold text-slate-900">{c.name}</span>
                    {c.year ? ` (${c.year})` : ''}
                  </p>
                ))}
                {hasItems(languages) && <p>Languages: {languages.join(', ')}</p>}
                {customSection?.items?.map((item) => (
                  <p key={item.id}>
                    <span className="font-semibold text-slate-900">{item.title}</span>
                  </p>
                ))}
              </div>
            </section>
          )}
        </div>
      </div>
    </div>
  );
}
