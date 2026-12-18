import { getContactItems, getFontClass, getSpacingTokens, hasItems } from './templateHelpers';

function MonarchHeading({ children, accentColor }) {
  return (
    <h2
      className="font-resume-serif text-[11px] font-bold uppercase tracking-[0.16em] pb-1 mb-2 border-b-[1.5px]"
      style={{ color: accentColor, borderColor: accentColor }}
    >
      {children}
    </h2>
  );
}

/**
 * Pro Template: Monarch Serif Gold
 * Luxury double-ruled editorial header, classic serif typography, and gold/accent dividers.
 */
export default function MonarchSerifGold({ resume, accentColor, fontFamily, spacing }) {
  const { personal, summary, experience, education, projects, skills, certifications, languages, customSection } = resume;
  const s = getSpacingTokens(spacing);
  const fontClass = getFontClass(fontFamily);
  const contacts = getContactItems(personal);

  return (
    <div className={`a4-sheet ${s.pagePad} ${fontClass} text-stone-900`}>
      <header className="text-center pb-3.5 mb-4 border-b-4 border-double" style={{ borderColor: accentColor }}>
        <h1 className="font-resume-serif text-[25px] font-bold tracking-tight text-stone-950">
          {personal.fullName || 'Your Name'}
        </h1>
        {personal.jobTitle && (
          <p className="text-[11.5px] font-semibold uppercase tracking-[0.18em] mt-1" style={{ color: accentColor }}>
            {personal.jobTitle}
          </p>
        )}
        {contacts.length > 0 && (
          <p className="text-[9.5px] text-stone-600 mt-2">{contacts.map((c) => c.label).join('  ·  ')}</p>
        )}
      </header>

      <div className={s.sectionGap}>
        {summary?.trim() && (
          <section>
            <MonarchHeading accentColor={accentColor}>Executive Statement</MonarchHeading>
            <p className={`${s.bodyText} text-stone-700`}>{summary}</p>
          </section>
        )}

        {hasItems(experience) && (
          <section>
            <MonarchHeading accentColor={accentColor}>Professional Experience</MonarchHeading>
            <div className={s.itemGap}>
              {experience.map((exp) => (
                <div key={exp.id} className="print-avoid-break">
                  <div className="flex items-baseline justify-between gap-2">
                    <h3 className="text-[11.5px] font-bold text-stone-950">
                      {exp.role}
                      {exp.company && <span className="font-normal italic text-stone-600">, {exp.company}</span>}
                    </h3>
                    <span className="text-[9px] text-stone-500 whitespace-nowrap">
                      {[exp.startDate, exp.current ? 'Present' : exp.endDate].filter(Boolean).join(' – ')}
                    </span>
                  </div>
                  {hasItems(exp.bullets?.filter((b) => b.trim())) && (
                    <ul className={`list-disc pl-4 mt-1 ${s.bulletGap} ${s.bodyText} text-stone-700`}>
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

        {hasItems(projects) && (
          <section>
            <MonarchHeading accentColor={accentColor}>Notable Engagements</MonarchHeading>
            <div className={s.itemGap}>
              {projects.map((proj) => (
                <div key={proj.id} className="print-avoid-break">
                  <h3 className="text-[10.5px] font-bold text-stone-900">{proj.name}</h3>
                  {proj.description && <p className={`${s.bodyText} text-stone-700`}>{proj.description}</p>}
                </div>
              ))}
            </div>
          </section>
        )}

        <div className="grid grid-cols-2 gap-5 print-avoid-break">
          {hasItems(education) && (
            <section>
              <MonarchHeading accentColor={accentColor}>Education</MonarchHeading>
              <div className="space-y-1.5">
                {education.map((edu) => (
                  <div key={edu.id}>
                    <p className="text-[10.5px] font-bold text-stone-900">{edu.degree}</p>
                    <p className="text-[9.5px] text-stone-600">{edu.school}</p>
                  </div>
                ))}
              </div>
            </section>
          )}
          {hasItems(skills) && (
            <section>
              <MonarchHeading accentColor={accentColor}>Expertise</MonarchHeading>
              <p className={`${s.bodyText} text-stone-700`}>{skills.join(' • ')}</p>
            </section>
          )}
        </div>

        {(hasItems(certifications) || hasItems(languages) || hasItems(customSection?.items)) && (
          <section className="print-avoid-break">
            <MonarchHeading accentColor={accentColor}>Honors &amp; Credentials</MonarchHeading>
            <div className={`${s.bodyText} text-stone-700 space-y-0.5`}>
              {certifications.map((c) => (
                <p key={c.id}>
                  <span className="font-semibold text-stone-900">{c.name}</span>
                  {c.year ? ` (${c.year})` : ''}
                </p>
              ))}
              {hasItems(languages) && <p>Languages: {languages.join(', ')}</p>}
              {customSection?.items?.map((item) => (
                <p key={item.id}>
                  <span className="font-semibold text-stone-900">{item.title}</span>
                </p>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
