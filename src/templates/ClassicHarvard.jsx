import { getContactItems, getFontClass, getSpacingTokens, hasItems } from './templateHelpers';

function HarvardHeading({ children, accentColor }) {
  return (
    <h2
      className="text-[10.5px] font-bold uppercase tracking-[0.08em] border-b border-neutral-800 pb-0.5 mb-1.5"
      style={{ color: accentColor }}
    >
      {children}
    </h2>
  );
}

/**
 * Free Template: Classic Harvard ATS
 * Traditional Ivy-League centered header, bold uppercase rules, ultra-ATS friendly.
 */
export default function ClassicHarvard({ resume, accentColor, fontFamily, spacing }) {
  const { personal, summary, experience, education, projects, skills, certifications, languages, customSection } = resume;
  const s = getSpacingTokens(spacing);
  const fontClass = getFontClass(fontFamily);
  const contacts = getContactItems(personal);

  return (
    <div className={`a4-sheet ${s.pagePad} ${fontClass} text-neutral-900`}>
      <header className="text-center pb-3 mb-3.5 border-b-2 border-neutral-900">
        <h1 className="text-[22px] font-bold tracking-tight text-neutral-950">
          {personal.fullName || 'Your Name'}
        </h1>
        {personal.jobTitle && (
          <p className="text-[11px] font-semibold mt-0.5" style={{ color: accentColor }}>
            {personal.jobTitle}
          </p>
        )}
        {contacts.length > 0 && (
          <p className="text-[9.5px] text-neutral-600 mt-1">
            {contacts.map((c) => c.label).join('  |  ')}
          </p>
        )}
      </header>

      <div className={s.sectionGap}>
        {hasItems(education) && (
          <section className="print-avoid-break">
            <HarvardHeading accentColor={accentColor}>Education</HarvardHeading>
            <div className={s.itemGap}>
              {education.map((edu) => (
                <div key={edu.id} className="flex items-baseline justify-between gap-2">
                  <div>
                    <h3 className="text-[11px] font-bold text-neutral-950">{edu.school || 'University'}</h3>
                    <p className="text-[10px] italic text-neutral-700">
                      {edu.degree}
                      {edu.gpa ? ` — GPA: ${edu.gpa}` : ''}
                    </p>
                  </div>
                  <span className="text-[9.5px] text-neutral-600 whitespace-nowrap">
                    {[edu.startDate, edu.endDate].filter(Boolean).join(' – ')}
                  </span>
                </div>
              ))}
            </div>
          </section>
        )}

        {summary?.trim() && (
          <section>
            <HarvardHeading accentColor={accentColor}>Summary</HarvardHeading>
            <p className={`${s.bodyText} text-neutral-800`}>{summary}</p>
          </section>
        )}

        {hasItems(experience) && (
          <section>
            <HarvardHeading accentColor={accentColor}>Experience</HarvardHeading>
            <div className={s.itemGap}>
              {experience.map((exp) => (
                <div key={exp.id} className="print-avoid-break">
                  <div className="flex items-baseline justify-between gap-2">
                    <h3 className="text-[11px] font-bold text-neutral-950">
                      {exp.company || 'Company'}
                      {exp.location && <span className="font-normal text-neutral-600">, {exp.location}</span>}
                    </h3>
                    <span className="text-[9.5px] text-neutral-600 whitespace-nowrap">
                      {[exp.startDate, exp.current ? 'Present' : exp.endDate].filter(Boolean).join(' – ')}
                    </span>
                  </div>
                  <p className="text-[10px] italic font-medium text-neutral-700">{exp.role}</p>
                  {hasItems(exp.bullets?.filter((b) => b.trim())) && (
                    <ul className={`list-disc pl-4 mt-1 ${s.bulletGap} ${s.bodyText} text-neutral-800`}>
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
            <HarvardHeading accentColor={accentColor}>Projects</HarvardHeading>
            <div className={s.itemGap}>
              {projects.map((proj) => (
                <div key={proj.id} className="print-avoid-break">
                  <h3 className="text-[10.5px] font-bold text-neutral-950">
                    {proj.name}
                    {proj.tech && <span className="font-normal text-neutral-600"> ({proj.tech})</span>}
                  </h3>
                  {proj.description && <p className={`${s.bodyText} text-neutral-800`}>{proj.description}</p>}
                </div>
              ))}
            </div>
          </section>
        )}

        {hasItems(skills) && (
          <section className="print-avoid-break">
            <HarvardHeading accentColor={accentColor}>Skills &amp; Interests</HarvardHeading>
            <p className={`${s.bodyText} text-neutral-800`}>{skills.join(', ')}</p>
          </section>
        )}

        {(hasItems(certifications) || hasItems(languages) || hasItems(customSection?.items)) && (
          <section className="print-avoid-break">
            <HarvardHeading accentColor={accentColor}>Additional</HarvardHeading>
            <div className={`${s.bodyText} text-neutral-800 space-y-0.5`}>
              {certifications.map((c) => (
                <p key={c.id}>
                  <span className="font-semibold">{c.name}</span>
                  {c.year ? ` (${c.year})` : ''}
                </p>
              ))}
              {hasItems(languages) && <p>Languages: {languages.join(', ')}</p>}
              {customSection?.items?.map((item) => (
                <p key={item.id}>
                  <span className="font-semibold">{item.title}</span>
                  {item.description ? ` — ${item.description}` : ''}
                </p>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
