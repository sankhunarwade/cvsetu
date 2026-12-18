import { getContactItems, getFontClass, getSpacingTokens, hasItems } from './templateHelpers';

function ApexHeading({ children, headingText, accentColor }) {
  return (
    <div className="flex items-center gap-2 mb-2">
      <span className="w-3 h-0.5" style={{ backgroundColor: accentColor }} />
      <h2 className={`${headingText} font-bold uppercase tracking-[0.14em] text-neutral-900`}>
        {children}
      </h2>
    </div>
  );
}

/**
 * Premium Template 1: Apex Executive Gold
 * Dark obsidian header + amber/gold accent bar + executive metrics row.
 */
export default function ApexExecutiveGold({ resume, accentColor, fontFamily, spacing }) {
  const { personal, summary, experience, education, projects, skills, certifications, languages, customSection } = resume;
  const s = getSpacingTokens(spacing);
  const fontClass = getFontClass(fontFamily);
  const contacts = getContactItems(personal);

  const metrics = [
    { label: 'Experience', value: hasItems(experience) ? `${experience.length}+ Roles` : 'Executive' },
    { label: 'Core Skills', value: hasItems(skills) ? `${skills.length} Verified` : 'Strategic' },
    { label: 'Credentials', value: hasItems(certifications) ? `${certifications.length} Certs` : education[0]?.gpa || 'Leadership' },
  ];

  return (
    <div className={`a4-sheet ${fontClass} text-neutral-900 flex flex-col`}>
      {/* Dark Obsidian Header */}
      <header className="bg-neutral-950 text-white px-[14mm] py-[9.5mm] relative">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h1 className="text-[24px] font-extrabold tracking-tight leading-none">
              {personal.fullName || 'Your Name'}
            </h1>
            {personal.jobTitle && (
              <p className="text-[12px] font-semibold mt-1.5" style={{ color: accentColor }}>
                {personal.jobTitle}
              </p>
            )}
          </div>
          {contacts.length > 0 && (
            <div className="text-right text-[9px] text-neutral-300 space-y-0.5">
              {contacts.slice(0, 4).map((c) => (
                <div key={c.key}>{c.label}</div>
              ))}
            </div>
          )}
        </div>
        {/* Amber/Accent Bar */}
        <div className="absolute bottom-0 left-0 right-0 h-[3px]" style={{ backgroundColor: accentColor }} />
      </header>

      {/* Metrics Row */}
      <div className="px-[14mm] pt-[6mm] pb-[2mm] grid grid-cols-3 gap-3 print-avoid-break">
        {metrics.map((m) => (
          <div key={m.label} className="px-3 py-2 rounded-lg bg-neutral-100 border border-neutral-200">
            <p className="text-[8.5px] font-bold uppercase tracking-wider text-neutral-500">{m.label}</p>
            <p className="text-[12px] font-extrabold text-neutral-950 mt-0.5">{m.value}</p>
          </div>
        ))}
      </div>

      <div className={`px-[14mm] py-[6mm] ${s.sectionGap}`}>
        {summary?.trim() && (
          <section>
            <ApexHeading headingText={s.headingText} accentColor={accentColor}>
              Executive Profile
            </ApexHeading>
            <p className={`${s.bodyText} text-neutral-700`}>{summary}</p>
          </section>
        )}

        {hasItems(experience) && (
          <section>
            <ApexHeading headingText={s.headingText} accentColor={accentColor}>
              Leadership Experience
            </ApexHeading>
            <div className={s.itemGap}>
              {experience.map((exp) => (
                <div key={exp.id} className="print-avoid-break">
                  <div className="flex items-baseline justify-between gap-2">
                    <h3 className="text-[11.5px] font-bold text-neutral-950">
                      {exp.role}
                      {exp.company && <span className="font-semibold text-neutral-600"> · {exp.company}</span>}
                    </h3>
                    <span className="text-[9px] font-semibold text-neutral-500 whitespace-nowrap">
                      {[exp.startDate, exp.current ? 'Present' : exp.endDate].filter(Boolean).join(' – ')}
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
            <ApexHeading headingText={s.headingText} accentColor={accentColor}>
              Strategic Initiatives
            </ApexHeading>
            <div className={s.itemGap}>
              {projects.map((proj) => (
                <div key={proj.id} className="print-avoid-break">
                  <h3 className="text-[10.5px] font-bold text-neutral-900">
                    {proj.name}
                    {proj.link && <span className="font-normal text-neutral-500 ml-1.5">({proj.link})</span>}
                  </h3>
                  {proj.description && <p className={`${s.bodyText} text-neutral-700`}>{proj.description}</p>}
                </div>
              ))}
            </div>
          </section>
        )}

        <div className="grid grid-cols-2 gap-5 print-avoid-break">
          {hasItems(education) && (
            <section>
              <ApexHeading headingText={s.headingText} accentColor={accentColor}>
                Education
              </ApexHeading>
              <div className="space-y-1.5">
                {education.map((edu) => (
                  <div key={edu.id}>
                    <p className="text-[10.5px] font-bold text-neutral-900">{edu.degree}</p>
                    <p className="text-[9.5px] text-neutral-600">
                      {edu.school} ({[edu.startDate, edu.endDate].filter(Boolean).join('–')})
                    </p>
                  </div>
                ))}
              </div>
            </section>
          )}
          {hasItems(skills) && (
            <section>
              <ApexHeading headingText={s.headingText} accentColor={accentColor}>
                Core Competencies
              </ApexHeading>
              <p className={`${s.bodyText} text-neutral-700`}>{skills.join(' · ')}</p>
            </section>
          )}
        </div>

        {(hasItems(certifications) || hasItems(languages) || hasItems(customSection?.items)) && (
          <section className="print-avoid-break">
            <ApexHeading headingText={s.headingText} accentColor={accentColor}>
              Board & Credentials
            </ApexHeading>
            <div className={`${s.bodyText} text-neutral-700 space-y-0.5`}>
              {certifications.map((c) => (
                <p key={c.id}>
                  <span className="font-semibold text-neutral-900">{c.name}</span>
                  {c.year ? ` (${c.year})` : ''}
                </p>
              ))}
              {hasItems(languages) && <p>Languages: {languages.join(', ')}</p>}
              {customSection?.items?.map((item) => (
                <p key={item.id}>
                  <span className="font-semibold text-neutral-900">{item.title}</span>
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
