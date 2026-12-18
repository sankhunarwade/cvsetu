import { getContactItems, getFontClass, getSpacingTokens, hasItems, hexToRgba } from './templateHelpers';

function FaangHeading({ children, headingText, accentColor }) {
  return (
    <h2
      className={`${headingText} font-extrabold uppercase tracking-[0.12em] pb-1 mb-2 border-b-[1.5px]`}
      style={{ color: accentColor, borderColor: '#e2e8f0' }}
    >
      {children}
    </h2>
  );
}

/**
 * Premium Template 3: FAANG Impact Pro
 * Ultra-clean recruiter tech layout + impact badges.
 */
export default function FaangImpactPro({ resume, accentColor, fontFamily, spacing }) {
  const { personal, summary, experience, education, projects, skills, certifications, languages, customSection } = resume;
  const s = getSpacingTokens(spacing);
  const fontClass = getFontClass(fontFamily);
  const contacts = getContactItems(personal);

  return (
    <div className={`a4-sheet ${s.pagePad} ${fontClass} text-slate-950`}>
      <header className="pb-3 mb-3.5 border-b-2 border-slate-900">
        <div className="flex items-baseline justify-between gap-3">
          <h1 className="text-[23px] font-extrabold tracking-tight text-slate-950">
            {personal.fullName || 'Your Name'}
          </h1>
          {personal.jobTitle && (
            <span
              className="text-[10.5px] font-bold px-2.5 py-0.5 rounded-full"
              style={{ backgroundColor: hexToRgba(accentColor, 0.1), color: accentColor }}
            >
              {personal.jobTitle}
            </span>
          )}
        </div>
        {contacts.length > 0 && (
          <div className="flex flex-wrap gap-x-3 gap-y-0.5 mt-1.5 text-[9.5px] text-slate-600">
            {contacts.map((c) => (
              <span key={c.key}>{c.label}</span>
            ))}
          </div>
        )}
      </header>

      <div className={s.sectionGap}>
        {summary?.trim() && (
          <section>
            <FaangHeading headingText={s.headingText} accentColor={accentColor}>
              Engineering Summary
            </FaangHeading>
            <p className={`${s.bodyText} text-slate-700`}>{summary}</p>
          </section>
        )}

        {hasItems(skills) && (
          <section className="print-avoid-break">
            <FaangHeading headingText={s.headingText} accentColor={accentColor}>
              Technical Skills
            </FaangHeading>
            <div className="flex flex-wrap gap-1.5">
              {skills.map((skill, idx) => (
                <span
                  key={idx}
                  className="px-2 py-0.5 rounded text-[9px] font-semibold border border-slate-200 bg-slate-50 text-slate-800"
                >
                  {skill}
                </span>
              ))}
            </div>
          </section>
        )}

        {hasItems(experience) && (
          <section>
            <FaangHeading headingText={s.headingText} accentColor={accentColor}>
              Work Experience
            </FaangHeading>
            <div className={s.itemGap}>
              {experience.map((exp, idx) => (
                <div key={exp.id} className="print-avoid-break">
                  <div className="flex items-baseline justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <h3 className="text-[11.5px] font-bold text-slate-950">
                        {exp.role}
                        {exp.company && <span className="font-semibold text-slate-600"> @ {exp.company}</span>}
                      </h3>
                      {idx === 0 && (
                        <span
                          className="text-[8px] font-bold uppercase px-1.5 py-0.5 rounded"
                          style={{ backgroundColor: hexToRgba(accentColor, 0.12), color: accentColor }}
                        >
                          High Impact
                        </span>
                      )}
                    </div>
                    <span className="text-[9px] font-medium text-slate-500 whitespace-nowrap">
                      {[exp.startDate, exp.current ? 'Present' : exp.endDate].filter(Boolean).join(' – ')}
                    </span>
                  </div>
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
            <FaangHeading headingText={s.headingText} accentColor={accentColor}>
              Systems & Projects
            </FaangHeading>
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

        {hasItems(education) && (
          <section className="print-avoid-break">
            <FaangHeading headingText={s.headingText} accentColor={accentColor}>
              Education
            </FaangHeading>
            <div className="space-y-1.5">
              {education.map((edu) => (
                <div key={edu.id} className="flex items-baseline justify-between gap-2">
                  <div>
                    <h3 className="text-[10.5px] font-bold text-slate-900">{edu.degree}</h3>
                    <p className="text-[9.5px] text-slate-600">
                      {edu.school}
                      {edu.gpa ? ` · GPA ${edu.gpa}` : ''}
                    </p>
                  </div>
                  <span className="text-[9px] text-slate-500">
                    {[edu.startDate, edu.endDate].filter(Boolean).join(' – ')}
                  </span>
                </div>
              ))}
            </div>
          </section>
        )}

        {(hasItems(certifications) || hasItems(languages) || hasItems(customSection?.items)) && (
          <section className="print-avoid-break">
            <FaangHeading headingText={s.headingText} accentColor={accentColor}>
              Certifications & Additional
            </FaangHeading>
            <div className={`${s.bodyText} text-slate-700 space-y-0.5`}>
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
