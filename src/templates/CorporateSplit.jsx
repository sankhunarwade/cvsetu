import { getContactItems, getFontClass, getSpacingTokens, hasItems, hexToRgba } from './templateHelpers';

function SideHeading({ children, accentColor }) {
  return (
    <h2
      className="text-[9.5px] font-bold uppercase tracking-[0.12em] pb-1 mb-2 border-b"
      style={{ color: accentColor, borderColor: hexToRgba(accentColor, 0.25) }}
    >
      {children}
    </h2>
  );
}

function MainHeading({ children, headingText, accentColor }) {
  return (
    <h2
      className={`${headingText} font-bold uppercase tracking-[0.1em] pb-1 mb-2.5 border-b border-slate-200`}
      style={{ color: accentColor }}
    >
      {children}
    </h2>
  );
}

/**
 * Template 5: Corporate Split
 * Left 32% soft-tinted sidebar for contact details, skills, languages, and certifications;
 * right 68% crisp white area for summary, experience, education, and projects.
 */
export default function CorporateSplit({ resume, accentColor, fontFamily, spacing }) {
  const { personal, summary, experience, education, projects, skills, certifications, languages, customSection } = resume;
  const s = getSpacingTokens(spacing);
  const fontClass = getFontClass(fontFamily);
  const contacts = getContactItems(personal);

  return (
    <div className={`a4-sheet ${fontClass} text-slate-900 flex`}>
      {/* Left 32% Soft-Tinted Sidebar */}
      <aside
        className="w-[32%] shrink-0 px-[9mm] py-[13mm] border-r border-slate-200/80 flex flex-col gap-5"
        style={{ backgroundColor: hexToRgba(accentColor, 0.06) }}
      >
        <div>
          <h1 className="text-[19px] font-extrabold tracking-tight text-slate-950 leading-tight">
            {personal.fullName || 'Your Name'}
          </h1>
          {personal.jobTitle && (
            <p className="text-[11px] font-semibold mt-1 leading-snug" style={{ color: accentColor }}>
              {personal.jobTitle}
            </p>
          )}
        </div>

        {contacts.length > 0 && (
          <div>
            <SideHeading accentColor={accentColor}>Contact</SideHeading>
            <ul className="space-y-1 text-[9.5px] text-slate-700 break-words">
              {contacts.map((c) => (
                <li key={c.key}>{c.label}</li>
              ))}
            </ul>
          </div>
        )}

        {hasItems(skills) && (
          <div>
            <SideHeading accentColor={accentColor}>Skills</SideHeading>
            <ul className="space-y-1 text-[9.5px] text-slate-700">
              {skills.map((skill, idx) => (
                <li key={idx} className="flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full shrink-0" style={{ backgroundColor: accentColor }} />
                  <span>{skill}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {hasItems(certifications) && (
          <div>
            <SideHeading accentColor={accentColor}>Certifications</SideHeading>
            <div className="space-y-2 text-[9.5px] text-slate-700">
              {certifications.map((cert) => (
                <div key={cert.id}>
                  <p className="font-semibold text-slate-900 leading-snug">{cert.name}</p>
                  <p className="text-[9px] text-slate-500">
                    {[cert.issuer, cert.year].filter(Boolean).join(' · ')}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}

        {hasItems(languages) && (
          <div>
            <SideHeading accentColor={accentColor}>Languages</SideHeading>
            <ul className="space-y-1 text-[9.5px] text-slate-700">
              {languages.map((lang, i) => (
                <li key={i}>{lang}</li>
              ))}
            </ul>
          </div>
        )}
      </aside>

      {/* Right 68% Crisp White Main Content */}
      <main className={`w-[68%] px-[11mm] py-[13mm] ${s.sectionGap}`}>
        {summary?.trim() && (
          <section>
            <MainHeading headingText={s.headingText} accentColor={accentColor}>Professional Profile</MainHeading>
            <p className={`${s.bodyText} text-slate-700`}>{summary}</p>
          </section>
        )}

        {hasItems(experience) && (
          <section>
            <MainHeading headingText={s.headingText} accentColor={accentColor}>Work Experience</MainHeading>
            <div className={s.itemGap}>
              {experience.map((exp) => (
                <div key={exp.id} className="print-avoid-break">
                  <div className="flex items-baseline justify-between gap-2">
                    <h3 className="text-[11.5px] font-bold text-slate-950">{exp.role || 'Role'}</h3>
                    <span className="text-[9px] font-medium text-slate-500 whitespace-nowrap">
                      {[exp.startDate, exp.current ? 'Present' : exp.endDate].filter(Boolean).join(' – ')}
                    </span>
                  </div>
                  <p className="text-[10px] font-semibold text-slate-600">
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
            <MainHeading headingText={s.headingText} accentColor={accentColor}>Projects</MainHeading>
            <div className={s.itemGap}>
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

        {hasItems(education) && (
          <section className="print-avoid-break">
            <MainHeading headingText={s.headingText} accentColor={accentColor}>Education</MainHeading>
            <div className={s.itemGap}>
              {education.map((edu) => (
                <div key={edu.id} className="flex items-baseline justify-between gap-2">
                  <div>
                    <h3 className="text-[10.5px] font-bold text-slate-900">{edu.degree}</h3>
                    <p className="text-[9.5px] text-slate-600">
                      {edu.school}
                      {edu.gpa ? ` · GPA: ${edu.gpa}` : ''}
                    </p>
                  </div>
                  <span className="text-[9px] text-slate-500 whitespace-nowrap">
                    {[edu.startDate, edu.endDate].filter(Boolean).join(' – ')}
                  </span>
                </div>
              ))}
            </div>
          </section>
        )}

        {hasItems(customSection?.items) && (
          <section className="print-avoid-break">
            <MainHeading headingText={s.headingText} accentColor={accentColor}>{customSection.title || 'Additional'}</MainHeading>
            <div className={s.itemGap}>
              {customSection.items.map((item) => (
                <div key={item.id}>
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="text-[10.5px] font-semibold text-slate-900">{item.title}</span>
                    {item.subtitle && <span className="text-[9px] text-slate-500">{item.subtitle}</span>}
                  </div>
                  {item.description && <p className={`${s.bodyText} text-slate-700`}>{item.description}</p>}
                </div>
              ))}
            </div>
          </section>
        )}
      </main>
    </div>
  );
}
