import { getContactItems, getFontClass, getSpacingTokens, hasItems, hexToRgba } from './templateHelpers';

function MainHeading({ children, headingText, accentColor }) {
  return (
    <div className="flex items-center gap-2 mb-2">
      <span className="w-2.5 h-2.5 rounded-sm shrink-0" style={{ backgroundColor: accentColor }} />
      <h2 className={`${headingText} font-bold uppercase tracking-[0.1em] text-slate-900`}>{children}</h2>
    </div>
  );
}

function SideHeading({ children, accentColor }) {
  return (
    <h2
      className="text-[10px] font-bold uppercase tracking-[0.12em] pb-1 mb-2 border-b"
      style={{ color: accentColor, borderColor: hexToRgba(accentColor, 0.25) }}
    >
      {children}
    </h2>
  );
}

/**
 * Template 2: Modern Executive
 * Bold header banner with refined typography, subtle accent bar, and structured two-column body.
 */
export default function ModernExecutive({ resume, accentColor, fontFamily, spacing }) {
  const { personal, summary, experience, education, projects, skills, certifications, languages, customSection } = resume;
  const s = getSpacingTokens(spacing);
  const fontClass = getFontClass(fontFamily);
  const contacts = getContactItems(personal);

  return (
    <div className={`a4-sheet ${fontClass} text-slate-900 flex flex-col`}>
      {/* Header Banner */}
      <header
        className="px-[14mm] py-[10mm] border-b"
        style={{
          backgroundColor: hexToRgba(accentColor, 0.06),
          borderColor: hexToRgba(accentColor, 0.18),
        }}
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <div className="w-10 h-1 rounded-full mb-2.5" style={{ backgroundColor: accentColor }} />
            <h1 className="text-[24px] font-extrabold tracking-tight text-slate-950 leading-none">
              {personal.fullName || 'Your Name'}
            </h1>
            {personal.jobTitle && (
              <p className="text-[13px] font-semibold mt-1.5" style={{ color: accentColor }}>
                {personal.jobTitle}
              </p>
            )}
          </div>
          {contacts.length > 0 && (
            <div className="text-right text-[9.5px] text-slate-600 space-y-0.5 shrink-0">
              {contacts.map((c) => (
                <div key={c.key}>{c.label}</div>
              ))}
            </div>
          )}
        </div>
      </header>

      {/* Two-Column Body */}
      <div className={`px-[14mm] py-[10mm] grid grid-cols-12 gap-6 flex-1`}>
        {/* Main Left Column (8 cols) */}
        <div className={`col-span-8 ${s.sectionGap}`}>
          {summary?.trim() && (
            <section>
              <MainHeading headingText={s.headingText} accentColor={accentColor}>Executive Summary</MainHeading>
              <p className={`${s.bodyText} text-slate-700`}>{summary}</p>
            </section>
          )}

          {hasItems(experience) && (
            <section>
              <MainHeading headingText={s.headingText} accentColor={accentColor}>Experience</MainHeading>
              <div className={s.itemGap}>
                {experience.map((exp) => (
                  <div key={exp.id} className="print-avoid-break pl-3 border-l-2 border-slate-200">
                    <div className="flex items-baseline justify-between gap-2">
                      <h3 className="text-[11.5px] font-bold text-slate-950">{exp.role || 'Role Title'}</h3>
                      <span className="text-[9px] font-medium text-slate-500 whitespace-nowrap">
                        {[exp.startDate, exp.current ? 'Present' : exp.endDate].filter(Boolean).join(' – ')}
                      </span>
                    </div>
                    <p className="text-[10px] font-semibold mt-0.5" style={{ color: accentColor }}>
                      {[exp.company, exp.location].filter(Boolean).join(' · ')}
                    </p>
                    {hasItems(exp.bullets?.filter((b) => b.trim())) && (
                      <ul className={`list-disc pl-4 mt-1.5 ${s.bulletGap} ${s.bodyText} text-slate-700`}>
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
              <MainHeading headingText={s.headingText} accentColor={accentColor}>Key Initiatives & Projects</MainHeading>
              <div className={s.itemGap}>
                {projects.map((proj) => (
                  <div key={proj.id} className="print-avoid-break">
                    <div className="flex items-baseline justify-between gap-2">
                      <h3 className="text-[11px] font-bold text-slate-900">{proj.name}</h3>
                      {proj.link && <span className="text-[9px] text-slate-500">{proj.link}</span>}
                    </div>
                    {proj.tech && (
                      <p className="text-[9.5px] font-medium text-slate-500">{proj.tech}</p>
                    )}
                    {proj.description && <p className={`${s.bodyText} text-slate-700 mt-0.5`}>{proj.description}</p>}
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>

        {/* Narrow Right Sidebar (4 cols) */}
        <aside className={`col-span-4 ${s.sectionGap}`}>
          {hasItems(skills) && (
            <section className="print-avoid-break">
              <SideHeading accentColor={accentColor}>Core Competencies</SideHeading>
              <div className="flex flex-wrap gap-1.5">
                {skills.map((skill, idx) => (
                  <span
                    key={idx}
                    className="px-2 py-0.5 rounded text-[9.5px] font-medium text-slate-800"
                    style={{ backgroundColor: hexToRgba(accentColor, 0.09) }}
                  >
                    {skill}
                  </span>
                ))}
              </div>
            </section>
          )}

          {hasItems(education) && (
            <section className="print-avoid-break">
              <SideHeading accentColor={accentColor}>Education</SideHeading>
              <div className="space-y-2.5">
                {education.map((edu) => (
                  <div key={edu.id}>
                    <h3 className="text-[10.5px] font-bold text-slate-900 leading-snug">{edu.degree}</h3>
                    <p className="text-[9.5px] text-slate-700">{edu.school}</p>
                    <p className="text-[9px] text-slate-500">
                      {[edu.startDate, edu.endDate].filter(Boolean).join(' – ')}
                      {edu.gpa ? ` · GPA ${edu.gpa}` : ''}
                    </p>
                  </div>
                ))}
              </div>
            </section>
          )}

          {hasItems(certifications) && (
            <section className="print-avoid-break">
              <SideHeading accentColor={accentColor}>Certifications</SideHeading>
              <div className="space-y-1.5 text-[9.5px] text-slate-700">
                {certifications.map((cert) => (
                  <div key={cert.id}>
                    <p className="font-semibold text-slate-900 leading-snug">{cert.name}</p>
                    <p className="text-[9px] text-slate-500">
                      {[cert.issuer, cert.year].filter(Boolean).join(' · ')}
                    </p>
                  </div>
                ))}
              </div>
            </section>
          )}

          {hasItems(languages) && (
            <section className="print-avoid-break">
              <SideHeading accentColor={accentColor}>Languages</SideHeading>
              <ul className="space-y-1 text-[9.5px] text-slate-700">
                {languages.map((lang, i) => (
                  <li key={i}>{lang}</li>
                ))}
              </ul>
            </section>
          )}

          {hasItems(customSection?.items) && (
            <section className="print-avoid-break">
              <SideHeading accentColor={accentColor}>{customSection.title || 'Highlights'}</SideHeading>
              <div className="space-y-2 text-[9.5px]">
                {customSection.items.map((item) => (
                  <div key={item.id}>
                    <p className="font-semibold text-slate-900">{item.title}</p>
                    {item.subtitle && <p className="text-[9px] text-slate-500">{item.subtitle}</p>}
                    {item.description && <p className="text-slate-600 mt-0.5">{item.description}</p>}
                  </div>
                ))}
              </div>
            </section>
          )}
        </aside>
      </div>
    </div>
  );
}
