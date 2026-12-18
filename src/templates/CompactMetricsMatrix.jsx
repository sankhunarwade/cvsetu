import { getContactItems, getFontClass, getSpacingTokens, hasItems, hexToRgba } from './templateHelpers';

function MatrixHeading({ children, headingText, accentColor }) {
  return (
    <h2
      className={`${headingText} font-bold uppercase tracking-[0.12em] pb-0.5 mb-2 border-b-[1.5px]`}
      style={{ color: accentColor, borderColor: hexToRgba(accentColor, 0.35) }}
    >
      {children}
    </h2>
  );
}

/**
 * Template 14: Compact Metrics Matrix
 * Dense layout featuring a top 3-box highlights strip plus clean structured experience blocks.
 */
export default function CompactMetricsMatrix({ resume, accentColor, fontFamily, spacing }) {
  const { personal, summary, experience, education, projects, skills, certifications, languages, customSection } = resume;
  const s = getSpacingTokens(spacing);
  const fontClass = getFontClass(fontFamily);
  const contacts = getContactItems(personal);

  const highlightBoxes = [
    {
      label: 'Experience',
      value: hasItems(experience) ? `${experience.length} Roles` : 'Ready to Lead',
      sub: experience[0]?.company || 'Industry Track Record',
    },
    {
      label: 'Core Stack',
      value: hasItems(skills) ? `${skills.length} Skills` : 'Multi-Disciplinary',
      sub: skills.slice(0, 3).join(', ') || 'Technical & Strategic',
    },
    {
      label: 'Credentials',
      value: hasItems(certifications)
        ? `${certifications.length} Certified`
        : education[0]?.gpa
        ? `GPA ${education[0].gpa}`
        : 'Verified',
      sub: education[0]?.degree || 'Academic & Projects',
    },
  ];

  return (
    <div className={`a4-sheet p-[11mm] ${fontClass} text-slate-900`}>
      <header className="flex items-start justify-between gap-4 pb-3 mb-3 border-b border-slate-300">
        <div>
          <h1 className="text-[21px] font-extrabold tracking-tight text-slate-950 leading-none">
            {personal.fullName || 'Your Name'}
          </h1>
          {personal.jobTitle && (
            <p className="text-[11.5px] font-semibold mt-1" style={{ color: accentColor }}>
              {personal.jobTitle}
            </p>
          )}
        </div>
        {contacts.length > 0 && (
          <div className="text-right text-[9px] text-slate-600 space-y-0.5">
            {contacts.slice(0, 4).map((c) => (
              <div key={c.key}>{c.label}</div>
            ))}
          </div>
        )}
      </header>

      {/* Top 3-Box Highlights Strip */}
      <div className="grid grid-cols-3 gap-2.5 mb-3.5 print-avoid-break">
        {highlightBoxes.map((box) => (
          <div
            key={box.label}
            className="p-2.5 rounded-lg border"
            style={{
              backgroundColor: hexToRgba(accentColor, 0.05),
              borderColor: hexToRgba(accentColor, 0.22),
            }}
          >
            <p className="text-[8.5px] font-bold uppercase tracking-wider text-slate-500">{box.label}</p>
            <p className="text-[12px] font-extrabold mt-0.5" style={{ color: accentColor }}>
              {box.value}
            </p>
            <p className="text-[8.5px] text-slate-600 truncate">{box.sub}</p>
          </div>
        ))}
      </div>

      <div className="space-y-3">
        {summary?.trim() && (
          <section>
            <MatrixHeading headingText={s.headingText} accentColor={accentColor}>
              Executive Summary
            </MatrixHeading>
            <p className="text-[10px] leading-[1.42] text-slate-700">{summary}</p>
          </section>
        )}

        {hasItems(experience) && (
          <section>
            <MatrixHeading headingText={s.headingText} accentColor={accentColor}>
              Experience
            </MatrixHeading>
            <div className="space-y-2">
              {experience.map((exp) => (
                <div key={exp.id} className="print-avoid-break">
                  <div className="flex items-baseline justify-between gap-2">
                    <h3 className="text-[11px] font-bold text-slate-950">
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

        {hasItems(projects) && (
          <section>
            <MatrixHeading headingText={s.headingText} accentColor={accentColor}>
              Key Projects
            </MatrixHeading>
            <div className="grid grid-cols-2 gap-2.5">
              {projects.map((proj) => (
                <div key={proj.id} className="print-avoid-break">
                  <h3 className="text-[10.5px] font-bold text-slate-900">
                    {proj.name}
                    {proj.link && <span className="font-normal text-slate-500"> · {proj.link}</span>}
                  </h3>
                  {proj.description && <p className="text-[9.5px] leading-[1.38] text-slate-700">{proj.description}</p>}
                </div>
              ))}
            </div>
          </section>
        )}

        <div className="grid grid-cols-2 gap-4 print-avoid-break">
          {hasItems(education) && (
            <section>
              <MatrixHeading headingText={s.headingText} accentColor={accentColor}>
                Education
              </MatrixHeading>
              <div className="space-y-1.5">
                {education.map((edu) => (
                  <div key={edu.id}>
                    <p className="text-[10px] font-bold text-slate-900">{edu.degree}</p>
                    <p className="text-[9px] text-slate-600">
                      {edu.school} ({[edu.startDate, edu.endDate].filter(Boolean).join('–')})
                    </p>
                  </div>
                ))}
              </div>
            </section>
          )}

          {hasItems(skills) && (
            <section>
              <MatrixHeading headingText={s.headingText} accentColor={accentColor}>
                Skills Matrix
              </MatrixHeading>
              <p className="text-[9.5px] leading-[1.42] text-slate-700">{skills.join(' • ')}</p>
            </section>
          )}
        </div>

        {(hasItems(certifications) || hasItems(languages) || hasItems(customSection?.items)) && (
          <section className="print-avoid-break">
            <MatrixHeading headingText={s.headingText} accentColor={accentColor}>
              Additional
            </MatrixHeading>
            <div className="text-[9.5px] text-slate-700 space-y-0.5">
              {certifications.map((c) => (
                <p key={c.id}>
                  <span className="font-semibold text-slate-900">{c.name}</span>
                  {c.issuer ? ` — ${c.issuer}` : ''}
                  {c.year ? ` (${c.year})` : ''}
                </p>
              ))}
              {hasItems(languages) && <p>Languages: {languages.join(', ')}</p>}
              {customSection?.items?.map((item) => (
                <p key={item.id}>
                  <span className="font-semibold text-slate-900">{item.title}</span>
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
