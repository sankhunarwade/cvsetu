import { getContactItems, getFontClass, getSpacingTokens, hasItems, hexToRgba } from './templateHelpers';

function MonoHeading({ prefix, children, accentColor }) {
  return (
    <h2 className="font-resume-mono text-[10.5px] font-semibold uppercase tracking-wider mb-2 flex items-center gap-2 text-slate-900">
      <span style={{ color: accentColor }}>{prefix}</span>
      <span>{children}</span>
      <span className="flex-1 h-px bg-slate-200" />
    </h2>
  );
}

/**
 * Template 3: Tech / Developer
 * Sleek monospace-accented headings, compact skill pill tags, GitHub/Portfolio link badges, and project blocks.
 */
export default function TechDeveloper({ resume, accentColor, fontFamily, spacing }) {
  const { personal, summary, experience, education, projects, skills, certifications, languages, customSection } = resume;
  const s = getSpacingTokens(spacing);
  const fontClass = getFontClass(fontFamily);
  const contacts = getContactItems(personal);

  return (
    <div className={`a4-sheet ${s.pagePad} ${fontClass} text-slate-900`}>
      {/* Header */}
      <header className="mb-4">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <div>
            <h1 className="text-[22px] font-bold tracking-tight text-slate-950">
              {personal.fullName || 'Your Name'}
            </h1>
            {personal.jobTitle && (
              <p className="font-resume-mono text-[11px] font-medium mt-0.5" style={{ color: accentColor }}>
                // {personal.jobTitle}
              </p>
            )}
          </div>
          <div className="text-right font-resume-mono text-[9px] text-slate-600 space-y-0.5">
            {personal.email && <div>{personal.email}</div>}
            {personal.phone && <div>{personal.phone}</div>}
            {personal.location && <div>{personal.location}</div>}
          </div>
        </div>

        {/* Link Badges */}
        {(personal.github || personal.website || personal.linkedin) && (
          <div className="flex flex-wrap gap-1.5 mt-2.5">
            {[personal.github, personal.website, personal.linkedin].filter(Boolean).map((link, i) => (
              <span
                key={i}
                className="font-resume-mono text-[9px] px-2 py-0.5 rounded border"
                style={{
                  borderColor: hexToRgba(accentColor, 0.3),
                  backgroundColor: hexToRgba(accentColor, 0.05),
                  color: accentColor,
                }}
              >
                {link}
              </span>
            ))}
          </div>
        )}
        {!personal.github && !personal.website && !personal.linkedin && contacts.length > 0 && (
          <div className="mt-2 font-resume-mono text-[9px] text-slate-500">
            {contacts.map((c) => c.label).join(' | ')}
          </div>
        )}
      </header>

      <div className={s.sectionGap}>
        {summary?.trim() && (
          <section>
            <MonoHeading prefix="01" accentColor={accentColor}>Profile</MonoHeading>
            <p className={`${s.bodyText} text-slate-700`}>{summary}</p>
          </section>
        )}

        {hasItems(skills) && (
          <section className="print-avoid-break">
            <MonoHeading prefix="02" accentColor={accentColor}>Tech Stack</MonoHeading>
            <div className="flex flex-wrap gap-1.5">
              {skills.map((skill, idx) => (
                <span
                  key={idx}
                  className="font-resume-mono text-[9px] px-2 py-0.5 rounded bg-slate-100 text-slate-800 border border-slate-200"
                >
                  {skill}
                </span>
              ))}
            </div>
          </section>
        )}

        {hasItems(experience) && (
          <section>
            <MonoHeading prefix="03" accentColor={accentColor}>Experience</MonoHeading>
            <div className={s.itemGap}>
              {experience.map((exp) => (
                <div key={exp.id} className="print-avoid-break">
                  <div className="flex items-baseline justify-between gap-2">
                    <h3 className="text-[11.5px] font-bold text-slate-950">
                      {exp.role}{' '}
                      {exp.company && (
                        <span className="font-semibold" style={{ color: accentColor }}>
                          @ {exp.company}
                        </span>
                      )}
                    </h3>
                    <span className="font-resume-mono text-[9px] text-slate-500 whitespace-nowrap">
                      {[exp.startDate, exp.current ? 'Present' : exp.endDate].filter(Boolean).join(' -> ')}
                    </span>
                  </div>
                  {exp.location && <p className="text-[9px] text-slate-500">{exp.location}</p>}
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
            <MonoHeading prefix="04" accentColor={accentColor}>Engineering Projects</MonoHeading>
            <div className="grid grid-cols-2 gap-2.5">
              {projects.map((proj) => (
                <div
                  key={proj.id}
                  className="print-avoid-break p-2.5 rounded border border-slate-200 bg-slate-50/60"
                >
                  <div className="flex items-baseline justify-between gap-1">
                    <h3 className="text-[10.5px] font-bold text-slate-950">{proj.name}</h3>
                    {proj.link && (
                      <span className="font-resume-mono text-[8.5px]" style={{ color: accentColor }}>
                        {proj.link}
                      </span>
                    )}
                  </div>
                  {proj.tech && (
                    <p className="font-resume-mono text-[8.5px] text-slate-500 mt-0.5">{proj.tech}</p>
                  )}
                  {proj.description && (
                    <p className="text-[9.5px] leading-[1.4] text-slate-700 mt-1">{proj.description}</p>
                  )}
                </div>
              ))}
            </div>
          </section>
        )}

        {(hasItems(education) || hasItems(certifications) || hasItems(languages)) && (
          <section className="print-avoid-break">
            <MonoHeading prefix="05" accentColor={accentColor}>Education & Credentials</MonoHeading>
            <div className="grid grid-cols-2 gap-4">
              {hasItems(education) && (
                <div className="space-y-1.5">
                  {education.map((edu) => (
                    <div key={edu.id}>
                      <p className="text-[10.5px] font-bold text-slate-900">{edu.degree}</p>
                      <p className="text-[9.5px] text-slate-600">
                        {edu.school} ({[edu.startDate, edu.endDate].filter(Boolean).join('–')})
                      </p>
                      {edu.gpa && <p className="font-resume-mono text-[8.5px] text-slate-500">GPA: {edu.gpa}</p>}
                    </div>
                  ))}
                </div>
              )}
              <div className="space-y-1 text-[9.5px] text-slate-700">
                {certifications.map((cert) => (
                  <p key={cert.id}>
                    <span className="font-semibold text-slate-900">{cert.name}</span>
                    {cert.year ? ` (${cert.year})` : ''}
                  </p>
                ))}
                {hasItems(languages) && (
                  <p className="text-slate-600">
                    <span className="font-semibold text-slate-900">Languages: </span>
                    {languages.join(', ')}
                  </p>
                )}
              </div>
            </div>
          </section>
        )}

        {hasItems(customSection?.items) && (
          <section className="print-avoid-break">
            <MonoHeading prefix="06" accentColor={accentColor}>{customSection.title || 'More'}</MonoHeading>
            <div className={s.itemGap}>
              {customSection.items.map((item) => (
                <div key={item.id}>
                  <span className="text-[10.5px] font-semibold text-slate-900">{item.title}</span>
                  {item.subtitle && <span className="font-resume-mono text-[9px] text-slate-500 ml-2">{item.subtitle}</span>}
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
