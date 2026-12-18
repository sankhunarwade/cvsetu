import { getContactItems, getFontClass, hasItems } from './templateHelpers';

function AcademicHeading({ children, accentColor }) {
  return (
    <h2
      className="text-[10.5px] font-bold uppercase tracking-[0.1em] border-b-[1.5px] pb-0.5 mb-1.5"
      style={{ color: accentColor, borderColor: accentColor }}
    >
      {children}
    </h2>
  );
}

/**
 * Template 6: Academic / Fresher Compact
 * Clean, dense single-page layout designed to highlight education, coursework, certifications, and projects prominently.
 */
export default function AcademicFresher({ resume, accentColor, fontFamily, spacing }) {
  const { personal, summary, experience, education, projects, skills, certifications, languages, customSection } = resume;
  const fontClass = getFontClass(fontFamily);
  const contacts = getContactItems(personal);

  const padClass = spacing === 'relaxed' ? 'p-[13mm]' : spacing === 'normal' ? 'p-[11mm]' : 'p-[9.5mm]';
  const gapClass = spacing === 'relaxed' ? 'space-y-3.5' : 'space-y-2.5';

  return (
    <div className={`a4-sheet ${padClass} ${fontClass} text-slate-900`}>
      {/* Centered Academic Header */}
      <header className="text-center pb-2.5 mb-3 border-b border-slate-300">
        <h1 className="text-[21px] font-bold tracking-tight text-slate-950">
          {personal.fullName || 'Your Name'}
        </h1>
        {personal.jobTitle && (
          <p className="text-[11px] font-semibold mt-0.5" style={{ color: accentColor }}>
            {personal.jobTitle}
          </p>
        )}
        {contacts.length > 0 && (
          <p className="text-[9px] text-slate-600 mt-1">
            {contacts.map((c) => c.label).join('  •  ')}
          </p>
        )}
      </header>

      <div className={gapClass}>
        {summary?.trim() && (
          <section>
            <AcademicHeading accentColor={accentColor}>Objective & Profile</AcademicHeading>
            <p className="text-[10px] leading-[1.42] text-slate-700">{summary}</p>
          </section>
        )}

        {/* Education Prominent Upfront */}
        {hasItems(education) && (
          <section>
            <AcademicHeading accentColor={accentColor}>Education</AcademicHeading>
            <div className="space-y-1.5">
              {education.map((edu) => (
                <div key={edu.id} className="print-avoid-break">
                  <div className="flex items-baseline justify-between gap-2">
                    <h3 className="text-[11px] font-bold text-slate-950">
                      {edu.school || 'University'} — <span className="font-semibold">{edu.degree}</span>
                    </h3>
                    <span className="text-[9px] text-slate-600 whitespace-nowrap">
                      {[edu.startDate, edu.endDate].filter(Boolean).join(' – ')}
                    </span>
                  </div>
                  {(edu.gpa || edu.highlights) && (
                    <p className="text-[9.5px] text-slate-700">
                      {[edu.gpa ? `GPA: ${edu.gpa}` : '', edu.highlights].filter(Boolean).join(' | ')}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Projects */}
        {hasItems(projects) && (
          <section>
            <AcademicHeading accentColor={accentColor}>Academic & Technical Projects</AcademicHeading>
            <div className="space-y-1.5">
              {projects.map((proj) => (
                <div key={proj.id} className="print-avoid-break">
                  <div className="flex items-baseline justify-between gap-2">
                    <h3 className="text-[10.5px] font-bold text-slate-900">
                      {proj.name}
                      {proj.tech && <span className="font-normal italic text-slate-600"> ({proj.tech})</span>}
                    </h3>
                    {proj.link && <span className="text-[9px] text-slate-500">{proj.link}</span>}
                  </div>
                  {proj.description && <p className="text-[10px] leading-[1.4] text-slate-700">{proj.description}</p>}
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Experience / Internships */}
        {hasItems(experience) && (
          <section>
            <AcademicHeading accentColor={accentColor}>Experience & Internships</AcademicHeading>
            <div className="space-y-2">
              {experience.map((exp) => (
                <div key={exp.id} className="print-avoid-break">
                  <div className="flex items-baseline justify-between gap-2">
                    <h3 className="text-[10.5px] font-bold text-slate-950">
                      {exp.role}
                      {exp.company && <span className="font-semibold text-slate-700"> — {exp.company}</span>}
                    </h3>
                    <span className="text-[9px] text-slate-500 whitespace-nowrap">
                      {[exp.startDate, exp.current ? 'Present' : exp.endDate].filter(Boolean).join(' – ')}
                    </span>
                  </div>
                  {hasItems(exp.bullets?.filter((b) => b.trim())) && (
                    <ul className="list-disc pl-4 mt-0.5 space-y-0.5 text-[10px] leading-[1.38] text-slate-700">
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

        {/* Skills */}
        {hasItems(skills) && (
          <section className="print-avoid-break">
            <AcademicHeading accentColor={accentColor}>Technical Skills & Tools</AcademicHeading>
            <p className="text-[10px] leading-[1.42] text-slate-700">{skills.join(' • ')}</p>
          </section>
        )}

        {/* Certifications & Languages */}
        {(hasItems(certifications) || hasItems(languages)) && (
          <section className="print-avoid-break">
            <AcademicHeading accentColor={accentColor}>Certifications & Languages</AcademicHeading>
            <div className="text-[10px] leading-[1.42] text-slate-700 space-y-0.5">
              {certifications.map((cert) => (
                <p key={cert.id}>
                  <span className="font-semibold text-slate-900">{cert.name}</span>
                  {cert.issuer ? `, ${cert.issuer}` : ''}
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

        {/* Custom */}
        {hasItems(customSection?.items) && (
          <section className="print-avoid-break">
            <AcademicHeading accentColor={accentColor}>{customSection.title || 'Honors & Activities'}</AcademicHeading>
            <div className="space-y-1 text-[10px] text-slate-700">
              {customSection.items.map((item) => (
                <p key={item.id}>
                  <span className="font-semibold text-slate-900">{item.title}</span>
                  {item.subtitle ? ` (${item.subtitle})` : ''}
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
