import { getContactItems, getFontClass, getSpacingTokens, hasItems, hexToRgba } from './templateHelpers';

function FlowHeading({ children, headingText, accentColor }) {
  return (
    <h2
      className={`${headingText} font-extrabold uppercase tracking-[0.12em] mb-2.5 flex items-center gap-2`}
      style={{ color: accentColor }}
    >
      <span>{children}</span>
      <span className="flex-1 h-px bg-slate-200" />
    </h2>
  );
}

/**
 * Template 12: Timeline Flow
 * Vertical timeline line with circular nodes connecting Experience and Education dates.
 */
export default function TimelineFlow({ resume, accentColor, fontFamily, spacing }) {
  const { personal, summary, experience, education, projects, skills, certifications, languages, customSection } = resume;
  const s = getSpacingTokens(spacing);
  const fontClass = getFontClass(fontFamily);
  const contacts = getContactItems(personal);

  return (
    <div className={`a4-sheet ${s.pagePad} ${fontClass} text-slate-900`}>
      <header className="pb-3.5 mb-4 border-b-2" style={{ borderColor: accentColor }}>
        <h1 className="text-[23px] font-extrabold tracking-tight text-slate-950 leading-none">
          {personal.fullName || 'Your Name'}
        </h1>
        {personal.jobTitle && (
          <p className="text-[12px] font-semibold mt-1" style={{ color: accentColor }}>
            {personal.jobTitle}
          </p>
        )}
        {contacts.length > 0 && (
          <p className="text-[9.5px] text-slate-600 mt-1.5">
            {contacts.map((c) => c.label).join('  •  ')}
          </p>
        )}
      </header>

      <div className={s.sectionGap}>
        {summary?.trim() && (
          <section>
            <FlowHeading headingText={s.headingText} accentColor={accentColor}>
              Summary
            </FlowHeading>
            <p className={`${s.bodyText} text-slate-700`}>{summary}</p>
          </section>
        )}

        {/* Experience with Vertical Timeline Line & Nodes */}
        {hasItems(experience) && (
          <section>
            <FlowHeading headingText={s.headingText} accentColor={accentColor}>
              Career Timeline
            </FlowHeading>
            <div className="relative pl-5 space-y-3">
              <div
                className="absolute left-[5px] top-1.5 bottom-1.5 w-[2px]"
                style={{ backgroundColor: hexToRgba(accentColor, 0.28) }}
              />
              {experience.map((exp) => (
                <div key={exp.id} className="relative print-avoid-break">
                  <span
                    className="absolute -left-5 top-1 w-3 h-3 rounded-full border-2 border-white shadow-xs"
                    style={{ backgroundColor: accentColor }}
                  />
                  <div className="flex items-baseline justify-between gap-2">
                    <h3 className="text-[11.5px] font-bold text-slate-950">
                      {exp.role}
                      {exp.company && <span className="font-semibold text-slate-600"> · {exp.company}</span>}
                    </h3>
                    <span
                      className="text-[9px] font-semibold px-2 py-0.5 rounded-full whitespace-nowrap"
                      style={{ backgroundColor: hexToRgba(accentColor, 0.09), color: accentColor }}
                    >
                      {[exp.startDate, exp.current ? 'Present' : exp.endDate].filter(Boolean).join(' – ')}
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

        {/* Education with Timeline Nodes */}
        {hasItems(education) && (
          <section className="print-avoid-break">
            <FlowHeading headingText={s.headingText} accentColor={accentColor}>
              Education Timeline
            </FlowHeading>
            <div className="relative pl-5 space-y-2.5">
              <div
                className="absolute left-[5px] top-1.5 bottom-1.5 w-[2px]"
                style={{ backgroundColor: hexToRgba(accentColor, 0.28) }}
              />
              {education.map((edu) => (
                <div key={edu.id} className="relative flex items-baseline justify-between gap-2">
                  <span
                    className="absolute -left-5 top-1 w-3 h-3 rounded-full border-2 bg-white"
                    style={{ borderColor: accentColor }}
                  />
                  <div>
                    <h3 className="text-[10.5px] font-bold text-slate-900">{edu.degree}</h3>
                    <p className="text-[9.5px] text-slate-600">
                      {edu.school}
                      {edu.gpa ? ` · GPA ${edu.gpa}` : ''}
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

        {hasItems(projects) && (
          <section>
            <FlowHeading headingText={s.headingText} accentColor={accentColor}>
              Projects
            </FlowHeading>
            <div className={s.itemGap}>
              {projects.map((proj) => (
                <div key={proj.id} className="print-avoid-break">
                  <div className="flex items-baseline justify-between gap-2">
                    <h3 className="text-[10.5px] font-bold text-slate-900">
                      {proj.name}
                      {proj.tech && <span className="font-normal text-slate-500"> · {proj.tech}</span>}
                    </h3>
                    {proj.link && <span className="text-[9px] text-slate-500">{proj.link}</span>}
                  </div>
                  {proj.description && <p className={`${s.bodyText} text-slate-700 mt-0.5`}>{proj.description}</p>}
                </div>
              ))}
            </div>
          </section>
        )}

        {hasItems(skills) && (
          <section className="print-avoid-break">
            <FlowHeading headingText={s.headingText} accentColor={accentColor}>
              Skills
            </FlowHeading>
            <p className={`${s.bodyText} text-slate-700`}>{skills.join(' · ')}</p>
          </section>
        )}

        {(hasItems(certifications) || hasItems(languages) || hasItems(customSection?.items)) && (
          <section className="print-avoid-break">
            <FlowHeading headingText={s.headingText} accentColor={accentColor}>
              Certifications & Additional
            </FlowHeading>
            <div className={`${s.bodyText} text-slate-700 space-y-1`}>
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
