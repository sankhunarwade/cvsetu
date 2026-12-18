import { getContactItems, getFontClass, getSpacingTokens, hasItems, hexToRgba } from './templateHelpers';

function AuroraHeading({ children, headingText, accentColor }) {
  return (
    <h2
      className={`${headingText} font-extrabold uppercase tracking-[0.12em] mb-2 flex items-center gap-2`}
      style={{ color: accentColor }}
    >
      <span className="w-2 h-2 rounded-full" style={{ backgroundColor: accentColor }} />
      <span>{children}</span>
    </h2>
  );
}

/**
 * Pro Template: Aurora Gradient Pro
 * Sleek orange-to-rose top gradient header with glass-pill contact badges & modern layout.
 */
export default function AuroraGradientPro({ resume, accentColor, fontFamily, spacing }) {
  const { personal, summary, experience, education, projects, skills, certifications, languages, customSection } = resume;
  const s = getSpacingTokens(spacing);
  const fontClass = getFontClass(fontFamily);
  const contacts = getContactItems(personal);

  return (
    <div className={`a4-sheet ${fontClass} text-slate-900`}>
      <header
        className="px-[14mm] py-[10mm] text-white"
        style={{
          background: `linear-gradient(120deg, ${accentColor} 0%, #be123c 100%)`,
        }}
      >
        <h1 className="text-[24px] font-black tracking-tight leading-none">
          {personal.fullName || 'Your Name'}
        </h1>
        {personal.jobTitle && (
          <p className="text-[12.5px] font-medium text-white/90 mt-1">{personal.jobTitle}</p>
        )}
        {contacts.length > 0 && (
          <div className="flex flex-wrap gap-1.5 mt-3">
            {contacts.map((c) => (
              <span
                key={c.key}
                className="px-2.5 py-0.5 rounded-full text-[9px] font-medium bg-white/15 border border-white/25"
              >
                {c.label}
              </span>
            ))}
          </div>
        )}
      </header>

      <div className={`px-[14mm] py-[9mm] ${s.sectionGap}`}>
        {summary?.trim() && (
          <section>
            <AuroraHeading headingText={s.headingText} accentColor={accentColor}>
              Profile
            </AuroraHeading>
            <p className={`${s.bodyText} text-slate-700`}>{summary}</p>
          </section>
        )}

        {hasItems(experience) && (
          <section>
            <AuroraHeading headingText={s.headingText} accentColor={accentColor}>
              Experience
            </AuroraHeading>
            <div className={s.itemGap}>
              {experience.map((exp) => (
                <div key={exp.id} className="print-avoid-break">
                  <div className="flex items-baseline justify-between gap-2">
                    <h3 className="text-[11.5px] font-bold text-slate-950">
                      {exp.role}
                      {exp.company && <span className="font-semibold text-slate-600"> · {exp.company}</span>}
                    </h3>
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
            <AuroraHeading headingText={s.headingText} accentColor={accentColor}>
              Projects
            </AuroraHeading>
            <div className="grid grid-cols-2 gap-3">
              {projects.map((proj) => (
                <div
                  key={proj.id}
                  className="print-avoid-break p-2.5 rounded-lg border"
                  style={{ borderColor: hexToRgba(accentColor, 0.22), backgroundColor: hexToRgba(accentColor, 0.03) }}
                >
                  <h3 className="text-[10.5px] font-bold text-slate-900">{proj.name}</h3>
                  {proj.description && <p className="text-[9.5px] text-slate-700 mt-0.5">{proj.description}</p>}
                </div>
              ))}
            </div>
          </section>
        )}

        <div className="grid grid-cols-2 gap-5 print-avoid-break">
          {hasItems(education) && (
            <section>
              <AuroraHeading headingText={s.headingText} accentColor={accentColor}>
                Education
              </AuroraHeading>
              <div className="space-y-1.5">
                {education.map((edu) => (
                  <div key={edu.id}>
                    <p className="text-[10.5px] font-bold text-slate-900">{edu.degree}</p>
                    <p className="text-[9.5px] text-slate-600">{edu.school}</p>
                  </div>
                ))}
              </div>
            </section>
          )}
          {hasItems(skills) && (
            <section>
              <AuroraHeading headingText={s.headingText} accentColor={accentColor}>
                Skills
              </AuroraHeading>
              <div className="flex flex-wrap gap-1">
                {skills.map((sk, i) => (
                  <span
                    key={i}
                    className="px-2 py-0.5 rounded-full text-[9px] font-semibold"
                    style={{ backgroundColor: hexToRgba(accentColor, 0.1), color: accentColor }}
                  >
                    {sk}
                  </span>
                ))}
              </div>
            </section>
          )}
        </div>

        {(hasItems(certifications) || hasItems(languages) || hasItems(customSection?.items)) && (
          <section className="print-avoid-break">
            <AuroraHeading headingText={s.headingText} accentColor={accentColor}>
              Credentials &amp; More
            </AuroraHeading>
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
                </p>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
