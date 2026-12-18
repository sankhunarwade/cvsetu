import { getContactItems, getFontClass, getSpacingTokens, hasItems } from './templateHelpers';

function SectionHeading({ children, headingText, accentColor }) {
  return (
    <h2
      className={`${headingText} font-bold uppercase tracking-[0.12em] pb-1 mb-2 border-b`}
      style={{ color: accentColor, borderColor: '#cbd5e1' }}
    >
      {children}
    </h2>
  );
}

/**
 * Template 1: Minimalist ATS (Classic Single Column)
 * Clean hierarchy, crisp thin dividers, zero graphics — optimized for strict ATS parsers.
 */
export default function MinimalistATS({ resume, accentColor, fontFamily, spacing }) {
  const { personal, summary, experience, education, projects, skills, certifications, languages, customSection } = resume;
  const s = getSpacingTokens(spacing);
  const fontClass = getFontClass(fontFamily);
  const contacts = getContactItems(personal);

  return (
    <div className={`a4-sheet ${s.pagePad} ${fontClass} text-slate-900`}>
      {/* Header */}
      <header className="pb-3 mb-3.5 border-b border-slate-300">
        <h1 className="text-[22px] font-bold tracking-tight text-slate-950 leading-tight">
          {personal.fullName || 'Your Name'}
        </h1>
        {personal.jobTitle && (
          <p className="text-[12.5px] font-medium mt-0.5" style={{ color: accentColor }}>
            {personal.jobTitle}
          </p>
        )}
        {contacts.length > 0 && (
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-0.5 mt-2 text-[9.5px] text-slate-600">
            {contacts.map((c, idx) => (
              <span key={c.key} className="inline-flex items-center gap-2.5">
                {idx > 0 && <span className="text-slate-300">|</span>}
                <span>{c.label}</span>
              </span>
            ))}
          </div>
        )}
      </header>

      <div className={s.sectionGap}>
        {/* Summary */}
        {summary?.trim() && (
          <section>
            <SectionHeading headingText={s.headingText} accentColor={accentColor}>Professional Summary</SectionHeading>
            <p className={`${s.bodyText} text-slate-700`}>{summary}</p>
          </section>
        )}

        {/* Experience */}
        {hasItems(experience) && (
          <section>
            <SectionHeading headingText={s.headingText} accentColor={accentColor}>Work Experience</SectionHeading>
            <div className={s.itemGap}>
              {experience.map((exp) => (
                <div key={exp.id} className="print-avoid-break">
                  <div className="flex items-baseline justify-between gap-2">
                    <h3 className="text-[11.5px] font-bold text-slate-900">
                      {exp.role || 'Role Title'}
                      {exp.company && <span className="font-semibold text-slate-700"> — {exp.company}</span>}
                    </h3>
                    <span className="text-[9.5px] text-slate-500 whitespace-nowrap">
                      {[exp.startDate, exp.current ? 'Present' : exp.endDate].filter(Boolean).join(' – ')}
                    </span>
                  </div>
                  {exp.location && <p className="text-[9.5px] text-slate-500 mb-1">{exp.location}</p>}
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

        {/* Projects */}
        {hasItems(projects) && (
          <section>
            <SectionHeading headingText={s.headingText} accentColor={accentColor}>Projects</SectionHeading>
            <div className={s.itemGap}>
              {projects.map((proj) => (
                <div key={proj.id} className="print-avoid-break">
                  <div className="flex items-baseline justify-between gap-2">
                    <h3 className="text-[11px] font-bold text-slate-900">
                      {proj.name || 'Project Name'}
                      {proj.tech && <span className="font-normal text-slate-500"> · {proj.tech}</span>}
                    </h3>
                    {proj.link && <span className="text-[9.5px] text-slate-500">{proj.link}</span>}
                  </div>
                  {proj.description && <p className={`${s.bodyText} text-slate-700 mt-0.5`}>{proj.description}</p>}
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Education */}
        {hasItems(education) && (
          <section>
            <SectionHeading headingText={s.headingText} accentColor={accentColor}>Education</SectionHeading>
            <div className={s.itemGap}>
              {education.map((edu) => (
                <div key={edu.id} className="print-avoid-break flex items-baseline justify-between gap-3">
                  <div>
                    <h3 className="text-[11px] font-bold text-slate-900">
                      {edu.degree || 'Degree'}
                      {edu.school && <span className="font-normal text-slate-700">, {edu.school}</span>}
                    </h3>
                    {(edu.gpa || edu.highlights) && (
                      <p className="text-[9.5px] text-slate-600 mt-0.5">
                        {[edu.gpa ? `GPA: ${edu.gpa}` : '', edu.highlights].filter(Boolean).join(' · ')}
                      </p>
                    )}
                  </div>
                  <span className="text-[9.5px] text-slate-500 whitespace-nowrap">
                    {[edu.startDate, edu.endDate].filter(Boolean).join(' – ')}
                  </span>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Skills */}
        {hasItems(skills) && (
          <section className="print-avoid-break">
            <SectionHeading headingText={s.headingText} accentColor={accentColor}>Skills</SectionHeading>
            <p className={`${s.bodyText} text-slate-700`}>{skills.join(' · ')}</p>
          </section>
        )}

        {/* Certifications & Languages */}
        {(hasItems(certifications) || hasItems(languages)) && (
          <section className="print-avoid-break">
            <SectionHeading headingText={s.headingText} accentColor={accentColor}>Certifications & Additional</SectionHeading>
            <div className={`${s.bodyText} text-slate-700 space-y-1`}>
              {certifications.map((cert) => (
                <p key={cert.id}>
                  <span className="font-semibold text-slate-900">{cert.name}</span>
                  {cert.issuer ? ` — ${cert.issuer}` : ''}
                  {cert.year ? ` (${cert.year})` : ''}
                </p>
              ))}
              {hasItems(languages) && (
                <p>
                  <span className="font-semibold text-slate-900">Languages: </span>
                  {languages.join(', ')}
                </p>
              )}
            </div>
          </section>
        )}

        {/* Custom Section */}
        {hasItems(customSection?.items) && (
          <section className="print-avoid-break">
            <SectionHeading headingText={s.headingText} accentColor={accentColor}>{customSection.title || 'Additional Information'}</SectionHeading>
            <div className={s.itemGap}>
              {customSection.items.map((item) => (
                <div key={item.id}>
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="text-[10.5px] font-semibold text-slate-900">{item.title}</span>
                    {item.subtitle && <span className="text-[9.5px] text-slate-500">{item.subtitle}</span>}
                  </div>
                  {item.description && <p className={`${s.bodyText} text-slate-700`}>{item.description}</p>}
                </div>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
