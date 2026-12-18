import { getContactItems, getFontClass, getInitials, getSpacingTokens, hasItems } from './templateHelpers';

function PrestigeHeading({ children, accentColor }) {
  return (
    <h2
      className="font-resume-serif text-[11px] font-bold uppercase tracking-[0.16em] text-center py-1 mb-2.5 border-y"
      style={{ color: accentColor, borderColor: '#d4d4d8' }}
    >
      {children}
    </h2>
  );
}

/**
 * Premium Template 4: C-Suite Prestige
 * Luxury editorial borders + initials header + leadership block.
 */
export default function CSuitePrestige({ resume, accentColor, fontFamily, spacing }) {
  const { personal, summary, experience, education, projects, skills, certifications, languages, customSection } = resume;
  const s = getSpacingTokens(spacing);
  const fontClass = getFontClass(fontFamily);
  const contacts = getContactItems(personal);
  const initials = getInitials(personal.fullName);

  return (
    <div className={`a4-sheet p-[13mm] ${fontClass} text-neutral-900`}>
      <div className="border border-neutral-300 p-[8mm] min-h-[271mm]">
        {/* Initials Header */}
        <header className="text-center pb-4 mb-4 border-b border-neutral-200">
          <div
            className="w-11 h-11 mx-auto mb-2.5 rounded-full border-2 flex items-center justify-center font-resume-serif font-bold text-sm"
            style={{ borderColor: accentColor, color: accentColor }}
          >
            {initials}
          </div>
          <h1 className="font-resume-serif text-[23px] font-bold tracking-tight text-neutral-950">
            {personal.fullName || 'Your Name'}
          </h1>
          {personal.jobTitle && (
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] mt-1" style={{ color: accentColor }}>
              {personal.jobTitle}
            </p>
          )}
          {contacts.length > 0 && (
            <p className="text-[9px] text-neutral-500 mt-2">
              {contacts.map((c) => c.label).join('   •   ')}
            </p>
          )}
        </header>

        <div className={s.sectionGap}>
          {summary?.trim() && (
            <section>
              <PrestigeHeading accentColor={accentColor}>Leadership Mandate</PrestigeHeading>
              <p className={`${s.bodyText} text-neutral-700 text-center max-w-[92%] mx-auto`}>{summary}</p>
            </section>
          )}

          {hasItems(experience) && (
            <section>
              <PrestigeHeading accentColor={accentColor}>Executive Tenure</PrestigeHeading>
              <div className={s.itemGap}>
                {experience.map((exp) => (
                  <div key={exp.id} className="print-avoid-break">
                    <div className="flex items-baseline justify-between gap-2">
                      <h3 className="text-[11.5px] font-bold text-neutral-950">
                        {exp.role}
                        {exp.company && <span className="font-normal italic text-neutral-600">, {exp.company}</span>}
                      </h3>
                      <span className="text-[9px] text-neutral-500 whitespace-nowrap">
                        {[exp.startDate, exp.current ? 'Present' : exp.endDate].filter(Boolean).join(' – ')}
                      </span>
                    </div>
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

          {hasItems(projects) && (
            <section>
              <PrestigeHeading accentColor={accentColor}>Key Board & Advisory Work</PrestigeHeading>
              <div className={s.itemGap}>
                {projects.map((proj) => (
                  <div key={proj.id} className="print-avoid-break">
                    <h3 className="text-[10.5px] font-bold text-neutral-900">
                      {proj.name}
                      {proj.link && <span className="font-normal text-neutral-500 ml-1.5">({proj.link})</span>}
                    </h3>
                    {proj.description && <p className={`${s.bodyText} text-neutral-700`}>{proj.description}</p>}
                  </div>
                ))}
              </div>
            </section>
          )}

          <div className="grid grid-cols-2 gap-6 print-avoid-break">
            {hasItems(education) && (
              <section>
                <PrestigeHeading accentColor={accentColor}>Education</PrestigeHeading>
                <div className="space-y-1.5 text-center">
                  {education.map((edu) => (
                    <div key={edu.id}>
                      <p className="text-[10.5px] font-bold text-neutral-900">{edu.degree}</p>
                      <p className="text-[9.5px] text-neutral-600">{edu.school}</p>
                    </div>
                  ))}
                </div>
              </section>
            )}
            {hasItems(skills) && (
              <section>
                <PrestigeHeading accentColor={accentColor}>Core Domains</PrestigeHeading>
                <p className={`${s.bodyText} text-neutral-700 text-center`}>{skills.join(' · ')}</p>
              </section>
            )}
          </div>

          {(hasItems(certifications) || hasItems(languages) || hasItems(customSection?.items)) && (
            <section className="print-avoid-break">
              <PrestigeHeading accentColor={accentColor}>Credentials & Honors</PrestigeHeading>
              <div className={`${s.bodyText} text-neutral-700 text-center space-y-0.5`}>
                {certifications.map((c) => (
                  <p key={c.id}>
                    <span className="font-semibold text-neutral-900">{c.name}</span>
                    {c.year ? ` (${c.year})` : ''}
                  </p>
                ))}
                {hasItems(languages) && <p>Languages: {languages.join(', ')}</p>}
                {customSection?.items?.map((item) => (
                  <p key={item.id}>
                    <span className="font-semibold text-neutral-900">{item.title}</span>
                    {item.description ? ` — ${item.description}` : ''}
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
