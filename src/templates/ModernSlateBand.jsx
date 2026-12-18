import { getContactItems, getFontClass, getSpacingTokens, hasItems, hexToRgba } from './templateHelpers';

function BandHeading({ children, headingText, accentColor }) {
  return (
    <h2
      className={`${headingText} font-bold uppercase tracking-[0.12em] pb-1 mb-2 border-b`}
      style={{ color: accentColor, borderColor: hexToRgba(accentColor, 0.25) }}
    >
      {children}
    </h2>
  );
}

/**
 * Free Template: Modern Slate Band
 * Soft tinted summary band + clean two-column experience & skills.
 */
export default function ModernSlateBand({ resume, accentColor, fontFamily, spacing }) {
  const { personal, summary, experience, education, projects, skills, certifications, languages, customSection } = resume;
  const s = getSpacingTokens(spacing);
  const fontClass = getFontClass(fontFamily);
  const contacts = getContactItems(personal);

  return (
    <div className={`a4-sheet ${s.pagePad} ${fontClass} text-slate-900`}>
      <header className="mb-3.5">
        <h1 className="text-[23px] font-extrabold tracking-tight text-slate-950 leading-none">
          {personal.fullName || 'Your Name'}
        </h1>
        {personal.jobTitle && (
          <p className="text-[12px] font-semibold mt-1" style={{ color: accentColor }}>
            {personal.jobTitle}
          </p>
        )}
        {contacts.length > 0 && (
          <p className="text-[9.5px] text-slate-500 mt-1.5">{contacts.map((c) => c.label).join('  ·  ')}</p>
        )}
      </header>

      {summary?.trim() && (
        <div
          className="p-3 rounded-lg mb-4 border-l-4"
          style={{ backgroundColor: hexToRgba(accentColor, 0.06), borderColor: accentColor }}
        >
          <p className={`${s.bodyText} text-slate-700`}>{summary}</p>
        </div>
      )}

      <div className="grid grid-cols-12 gap-5">
        <div className={`col-span-8 ${s.sectionGap}`}>
          {hasItems(experience) && (
            <section>
              <BandHeading headingText={s.headingText} accentColor={accentColor}>
                Experience
              </BandHeading>
              <div className={s.itemGap}>
                {experience.map((exp) => (
                  <div key={exp.id} className="print-avoid-break">
                    <div className="flex items-baseline justify-between gap-2">
                      <h3 className="text-[11px] font-bold text-slate-950">{exp.role}</h3>
                      <span className="text-[9px] text-slate-500 whitespace-nowrap">
                        {[exp.startDate, exp.current ? 'Present' : exp.endDate].filter(Boolean).join(' – ')}
                      </span>
                    </div>
                    <p className="text-[9.5px] font-semibold text-slate-600">
                      {[exp.company, exp.location].filter(Boolean).join(' · ')}
                    </p>
                    {hasItems(exp.bullets?.filter((b) => b.trim())) && (
                      <ul className={`list-disc pl-4 mt-1 ${s.bulletGap} ${s.bodyText} text-slate-700`}>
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
              <BandHeading headingText={s.headingText} accentColor={accentColor}>
                Projects
              </BandHeading>
              <div className={s.itemGap}>
                {projects.map((proj) => (
                  <div key={proj.id} className="print-avoid-break">
                    <h3 className="text-[10.5px] font-bold text-slate-900">
                      {proj.name}
                      {proj.link && <span className="font-normal text-slate-500 ml-1.5">({proj.link})</span>}
                    </h3>
                    {proj.description && <p className={`${s.bodyText} text-slate-700`}>{proj.description}</p>}
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>

        <aside className={`col-span-4 ${s.sectionGap}`}>
          {hasItems(skills) && (
            <section className="print-avoid-break">
              <BandHeading headingText={s.headingText} accentColor={accentColor}>
                Skills
              </BandHeading>
              <div className="flex flex-wrap gap-1">
                {skills.map((sk, idx) => (
                  <span
                    key={idx}
                    className="px-2 py-0.5 rounded bg-slate-100 text-slate-800 text-[9px] font-medium"
                  >
                    {sk}
                  </span>
                ))}
              </div>
            </section>
          )}

          {hasItems(education) && (
            <section className="print-avoid-break">
              <BandHeading headingText={s.headingText} accentColor={accentColor}>
                Education
              </BandHeading>
              <div className="space-y-2">
                {education.map((edu) => (
                  <div key={edu.id}>
                    <p className="text-[10.5px] font-bold text-slate-900">{edu.degree}</p>
                    <p className="text-[9.5px] text-slate-600">{edu.school}</p>
                    <p className="text-[9px] text-slate-500">
                      {[edu.startDate, edu.endDate].filter(Boolean).join(' – ')}
                    </p>
                  </div>
                ))}
              </div>
            </section>
          )}

          {(hasItems(certifications) || hasItems(languages) || hasItems(customSection?.items)) && (
            <section className="print-avoid-break">
              <BandHeading headingText={s.headingText} accentColor={accentColor}>
                Credentials
              </BandHeading>
              <div className="text-[9.5px] text-slate-700 space-y-1">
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
        </aside>
      </div>
    </div>
  );
}
