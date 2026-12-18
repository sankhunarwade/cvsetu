import { getContactItems, getFontClass, getInitials, getSpacingTokens, hasItems, hexToRgba } from './templateHelpers';

function SectionLabel({ children, accentColor }) {
  return (
    <h2
      className="text-[9.5px] font-extrabold uppercase tracking-[0.16em] mb-2"
      style={{ color: accentColor }}
    >
      {children}
    </h2>
  );
}

/**
 * Template 4: Creative Designer
 * Subtle left-edge colored accent bar with clean circular initials badge, generous whitespace, and typographic contrast.
 */
export default function CreativeDesigner({ resume, accentColor, fontFamily, spacing }) {
  const { personal, summary, experience, education, projects, skills, certifications, languages, customSection } = resume;
  const s = getSpacingTokens(spacing);
  const fontClass = getFontClass(fontFamily);
  const contacts = getContactItems(personal);
  const initials = getInitials(personal.fullName);

  return (
    <div className={`a4-sheet ${fontClass} text-slate-900 flex`}>
      {/* Left-edge colored accent bar */}
      <div className="w-[4.5mm] shrink-0" style={{ backgroundColor: accentColor }} />

      <div className={`flex-1 ${s.pagePad}`}>
        {/* Header with circular initials badge */}
        <header className="flex items-start justify-between gap-4 pb-4 mb-4 border-b border-slate-200">
          <div className="flex items-center gap-3.5">
            <div
              className="w-12 h-12 rounded-full flex items-center justify-center text-white font-bold text-[15px] tracking-wider shrink-0"
              style={{ backgroundColor: accentColor }}
            >
              {initials}
            </div>
            <div>
              <h1 className="text-[23px] font-extrabold tracking-tight text-slate-950 leading-none">
                {personal.fullName || 'Your Name'}
              </h1>
              {personal.jobTitle && (
                <p className="text-[12px] font-medium text-slate-600 mt-1">{personal.jobTitle}</p>
              )}
            </div>
          </div>
          {contacts.length > 0 && (
            <div className="text-right text-[9px] text-slate-500 space-y-0.5 leading-snug">
              {contacts.map((c) => (
                <div key={c.key}>{c.label}</div>
              ))}
            </div>
          )}
        </header>

        <div className={s.sectionGap}>
          {summary?.trim() && (
            <section className="grid grid-cols-12 gap-4">
              <div className="col-span-3">
                <SectionLabel accentColor={accentColor}>About</SectionLabel>
              </div>
              <div className="col-span-9">
                <p className={`${s.bodyText} text-slate-700`}>{summary}</p>
              </div>
            </section>
          )}

          {hasItems(experience) && (
            <section className="grid grid-cols-12 gap-4">
              <div className="col-span-3">
                <SectionLabel accentColor={accentColor}>Experience</SectionLabel>
              </div>
              <div className={`col-span-9 ${s.itemGap}`}>
                {experience.map((exp) => (
                  <div key={exp.id} className="print-avoid-break">
                    <div className="flex items-baseline justify-between gap-2">
                      <h3 className="text-[11.5px] font-bold text-slate-950">{exp.role || 'Role'}</h3>
                      <span className="text-[9px] text-slate-400 whitespace-nowrap">
                        {[exp.startDate, exp.current ? 'Present' : exp.endDate].filter(Boolean).join(' – ')}
                      </span>
                    </div>
                    <p className="text-[10px] font-medium text-slate-600">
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
            <section className="grid grid-cols-12 gap-4">
              <div className="col-span-3">
                <SectionLabel accentColor={accentColor}>Selected Work</SectionLabel>
              </div>
              <div className={`col-span-9 ${s.itemGap}`}>
                {projects.map((proj) => (
                  <div key={proj.id} className="print-avoid-break">
                    <div className="flex items-baseline justify-between gap-2">
                      <h3 className="text-[11px] font-bold text-slate-900">{proj.name}</h3>
                      {proj.link && <span className="text-[9px] text-slate-500">{proj.link}</span>}
                    </div>
                    {proj.tech && <p className="text-[9px] text-slate-500">{proj.tech}</p>}
                    {proj.description && <p className={`${s.bodyText} text-slate-700 mt-0.5`}>{proj.description}</p>}
                  </div>
                ))}
              </div>
            </section>
          )}

          {hasItems(skills) && (
            <section className="grid grid-cols-12 gap-4 print-avoid-break">
              <div className="col-span-3">
                <SectionLabel accentColor={accentColor}>Expertise</SectionLabel>
              </div>
              <div className="col-span-9 flex flex-wrap gap-1.5">
                {skills.map((skill, idx) => (
                  <span
                    key={idx}
                    className="px-2.5 py-0.5 rounded-full text-[9.5px] font-medium"
                    style={{
                      backgroundColor: hexToRgba(accentColor, 0.08),
                      color: accentColor,
                    }}
                  >
                    {skill}
                  </span>
                ))}
              </div>
            </section>
          )}

          {hasItems(education) && (
            <section className="grid grid-cols-12 gap-4 print-avoid-break">
              <div className="col-span-3">
                <SectionLabel accentColor={accentColor}>Education</SectionLabel>
              </div>
              <div className="col-span-9 space-y-2">
                {education.map((edu) => (
                  <div key={edu.id} className="flex items-baseline justify-between gap-2">
                    <div>
                      <h3 className="text-[10.5px] font-bold text-slate-900">{edu.degree}</h3>
                      <p className="text-[9.5px] text-slate-600">{edu.school}</p>
                    </div>
                    <span className="text-[9px] text-slate-400">
                      {[edu.startDate, edu.endDate].filter(Boolean).join(' – ')}
                    </span>
                  </div>
                ))}
              </div>
            </section>
          )}

          {(hasItems(certifications) || hasItems(languages) || hasItems(customSection?.items)) && (
            <section className="grid grid-cols-12 gap-4 print-avoid-break">
              <div className="col-span-3">
                <SectionLabel accentColor={accentColor}>More</SectionLabel>
              </div>
              <div className={`col-span-9 ${s.bodyText} text-slate-700 space-y-1.5`}>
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
                {customSection?.items?.map((item) => (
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
    </div>
  );
}
