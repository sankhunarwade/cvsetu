import { getFontClass, getSpacingTokens, hasItems, hexToRgba } from './templateHelpers';

function CarbonHeading({ children, accentColor }) {
  return (
    <h2 className="font-resume-mono text-[10.5px] font-bold uppercase tracking-wider mb-2 flex items-center gap-2 text-neutral-950">
      <span style={{ color: accentColor }}>&gt;</span>
      <span>{children}</span>
      <span className="flex-1 h-px bg-neutral-200" />
    </h2>
  );
}

/**
 * Pro Template: Carbon Tech Grid
 * Dark carbon header with monospace terminal badges, tech stack pills & project cards.
 */
export default function CarbonTechGrid({ resume, accentColor, fontFamily, spacing }) {
  const { personal, summary, experience, education, projects, skills, certifications, languages, customSection } = resume;
  const s = getSpacingTokens(spacing);
  const fontClass = getFontClass(fontFamily);

  return (
    <div className={`a4-sheet ${fontClass} text-neutral-900`}>
      <header className="bg-neutral-950 text-white px-[14mm] py-[9mm] flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-[22px] font-bold tracking-tight leading-none">
            {personal.fullName || 'Your Name'}
          </h1>
          {personal.jobTitle && (
            <p className="font-resume-mono text-[11px] mt-1.5" style={{ color: accentColor }}>
              $ {personal.jobTitle}
            </p>
          )}
        </div>
        <div className="font-resume-mono text-[9px] text-neutral-300 text-right space-y-0.5">
          {personal.email && <div>{personal.email}</div>}
          {personal.github && <div style={{ color: accentColor }}>{personal.github}</div>}
          {personal.location && <div>{personal.location}</div>}
        </div>
      </header>

      <div className={`px-[14mm] py-[8mm] ${s.sectionGap}`}>
        {summary?.trim() && (
          <section>
            <CarbonHeading accentColor={accentColor}>README.md</CarbonHeading>
            <p className={`${s.bodyText} text-neutral-700`}>{summary}</p>
          </section>
        )}

        {hasItems(skills) && (
          <section className="print-avoid-break">
            <CarbonHeading accentColor={accentColor}>Stack</CarbonHeading>
            <div className="flex flex-wrap gap-1.5">
              {skills.map((sk, idx) => (
                <span
                  key={idx}
                  className="font-resume-mono text-[9px] px-2 py-0.5 rounded border"
                  style={{
                    borderColor: hexToRgba(accentColor, 0.3),
                    backgroundColor: hexToRgba(accentColor, 0.06),
                    color: '#171717',
                  }}
                >
                  {sk}
                </span>
              ))}
            </div>
          </section>
        )}

        {hasItems(experience) && (
          <section>
            <CarbonHeading accentColor={accentColor}>Experience</CarbonHeading>
            <div className={s.itemGap}>
              {experience.map((exp) => (
                <div key={exp.id} className="print-avoid-break">
                  <div className="flex items-baseline justify-between gap-2">
                    <h3 className="text-[11.5px] font-bold text-neutral-950">
                      {exp.role}{' '}
                      {exp.company && (
                        <span className="font-semibold" style={{ color: accentColor }}>
                          @ {exp.company}
                        </span>
                      )}
                    </h3>
                    <span className="font-resume-mono text-[9px] text-neutral-500 whitespace-nowrap">
                      {[exp.startDate, exp.current ? 'Present' : exp.endDate].filter(Boolean).join('..')}
                    </span>
                  </div>
                  {hasItems(exp.bullets?.filter((b) => b.trim())) && (
                    <ul className={`list-disc pl-4 mt-1 ${s.bulletGap} ${s.bodyText} text-neutral-700`}>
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
            <CarbonHeading accentColor={accentColor}>Repositories</CarbonHeading>
            <div className="grid grid-cols-2 gap-2.5">
              {projects.map((proj) => (
                <div key={proj.id} className="print-avoid-break p-2.5 rounded-lg bg-neutral-50 border border-neutral-200">
                  <h3 className="text-[10.5px] font-bold text-neutral-950">{proj.name}</h3>
                  {proj.tech && <p className="font-resume-mono text-[8.5px] text-neutral-500">{proj.tech}</p>}
                  {proj.description && <p className="text-[9.5px] text-neutral-700 mt-1">{proj.description}</p>}
                </div>
              ))}
            </div>
          </section>
        )}

        {(hasItems(education) || hasItems(certifications) || hasItems(languages) || hasItems(customSection?.items)) && (
          <section className="print-avoid-break">
            <CarbonHeading accentColor={accentColor}>Credentials</CarbonHeading>
            <div className="grid grid-cols-2 gap-4 text-[9.5px] text-neutral-700">
              <div className="space-y-1">
                {education.map((edu) => (
                  <p key={edu.id}>
                    <span className="font-bold text-neutral-900">{edu.degree}</span> — {edu.school}
                  </p>
                ))}
              </div>
              <div className="space-y-1">
                {certifications.map((c) => (
                  <p key={c.id}>
                    <span className="font-semibold text-neutral-900">{c.name}</span>
                    {c.year ? ` (${c.year})` : ''}
                  </p>
                ))}
                {hasItems(languages) && <p>Languages: {languages.join(', ')}</p>}
                {customSection?.items?.map((item) => (
                  <p key={item.id}>{item.title}</p>
                ))}
              </div>
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
