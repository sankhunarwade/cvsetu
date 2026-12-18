import { getContactItems, getFontClass, getSpacingTokens, hasItems, hexToRgba } from './templateHelpers';

function RightSideHeading({ children, accentColor }) {
  return (
    <h2
      className="text-[9.5px] font-bold uppercase tracking-[0.12em] pb-1 mb-2 border-b"
      style={{ color: accentColor, borderColor: hexToRgba(accentColor, 0.25) }}
    >
      {children}
    </h2>
  );
}

function LeftMainHeading({ children, headingText, accentColor }) {
  return (
    <h2
      className={`${headingText} font-bold uppercase tracking-[0.1em] pb-1 mb-2 border-b border-slate-200`}
      style={{ color: accentColor }}
    >
      {children}
    </h2>
  );
}

/**
 * Free Template: Right Sidebar Clean
 * Reversed 68% crisp white main column + 32% soft-tinted right sidebar.
 */
export default function RightSidebarClean({ resume, accentColor, fontFamily, spacing }) {
  const { personal, summary, experience, education, projects, skills, certifications, languages, customSection } = resume;
  const s = getSpacingTokens(spacing);
  const fontClass = getFontClass(fontFamily);
  const contacts = getContactItems(personal);

  return (
    <div className={`a4-sheet ${fontClass} text-slate-900 flex`}>
      <main className={`w-[68%] px-[11mm] py-[13mm] ${s.sectionGap}`}>
        <header className="pb-3 border-b border-slate-200">
          <h1 className="text-[22px] font-extrabold tracking-tight text-slate-950 leading-none">
            {personal.fullName || 'Your Name'}
          </h1>
          {personal.jobTitle && (
            <p className="text-[12px] font-semibold mt-1" style={{ color: accentColor }}>
              {personal.jobTitle}
            </p>
          )}
        </header>

        {summary?.trim() && (
          <section>
            <LeftMainHeading headingText={s.headingText} accentColor={accentColor}>
              Summary
            </LeftMainHeading>
            <p className={`${s.bodyText} text-slate-700`}>{summary}</p>
          </section>
        )}

        {hasItems(experience) && (
          <section>
            <LeftMainHeading headingText={s.headingText} accentColor={accentColor}>
              Work Experience
            </LeftMainHeading>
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
            <LeftMainHeading headingText={s.headingText} accentColor={accentColor}>
              Projects
            </LeftMainHeading>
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
      </main>

      <aside
        className="w-[32%] shrink-0 px-[8.5mm] py-[13mm] border-l border-slate-200/80 flex flex-col gap-5"
        style={{ backgroundColor: hexToRgba(accentColor, 0.06) }}
      >
        {contacts.length > 0 && (
          <div>
            <RightSideHeading accentColor={accentColor}>Contact</RightSideHeading>
            <ul className="space-y-1 text-[9.5px] text-slate-700 break-words">
              {contacts.map((c) => (
                <li key={c.key}>{c.label}</li>
              ))}
            </ul>
          </div>
        )}

        {hasItems(education) && (
          <div>
            <RightSideHeading accentColor={accentColor}>Education</RightSideHeading>
            <div className="space-y-2">
              {education.map((edu) => (
                <div key={edu.id}>
                  <p className="text-[10px] font-bold text-slate-900">{edu.degree}</p>
                  <p className="text-[9px] text-slate-600">{edu.school}</p>
                  <p className="text-[8.5px] text-slate-500">
                    {[edu.startDate, edu.endDate].filter(Boolean).join(' – ')}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}

        {hasItems(skills) && (
          <div>
            <RightSideHeading accentColor={accentColor}>Skills</RightSideHeading>
            <div className="flex flex-wrap gap-1">
              {skills.map((sk, idx) => (
                <span
                  key={idx}
                  className="px-2 py-0.5 rounded bg-white border border-slate-200 text-[9px] font-medium text-slate-800"
                >
                  {sk}
                </span>
              ))}
            </div>
          </div>
        )}

        {hasItems(certifications) && (
          <div>
            <RightSideHeading accentColor={accentColor}>Certifications</RightSideHeading>
            <div className="space-y-1.5 text-[9.5px] text-slate-700">
              {certifications.map((c) => (
                <p key={c.id}>
                  <span className="font-semibold text-slate-900">{c.name}</span>
                  {c.year ? ` (${c.year})` : ''}
                </p>
              ))}
            </div>
          </div>
        )}

        {hasItems(languages) && (
          <div>
            <RightSideHeading accentColor={accentColor}>Languages</RightSideHeading>
            <p className="text-[9.5px] text-slate-700">{languages.join(', ')}</p>
          </div>
        )}

        {hasItems(customSection?.items) && (
          <div>
            <RightSideHeading accentColor={accentColor}>{customSection.title || 'More'}</RightSideHeading>
            <div className="space-y-1 text-[9.5px] text-slate-700">
              {customSection.items.map((item) => (
                <p key={item.id} className="font-medium text-slate-900">
                  {item.title}
                </p>
              ))}
            </div>
          </div>
        )}
      </aside>
    </div>
  );
}
