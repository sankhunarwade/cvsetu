import { getContactItems, getFontClass, getSpacingTokens, hasItems } from './templateHelpers';

function SwissLabel({ children, accentColor }) {
  return (
    <h2
      className="text-[9.5px] font-black uppercase tracking-[0.18em] pt-0.5"
      style={{ color: accentColor }}
    >
      {children}
    </h2>
  );
}

/**
 * Template 13: Swiss Grid Editorial
 * Bold oversized typography, crisp grid rules, uppercase section labels.
 */
export default function SwissGridEditorial({ resume, accentColor, fontFamily, spacing }) {
  const { personal, summary, experience, education, projects, skills, certifications, languages, customSection } = resume;
  const s = getSpacingTokens(spacing);
  const fontClass = getFontClass(fontFamily);
  const contacts = getContactItems(personal);

  return (
    <div className={`a4-sheet ${s.pagePad} ${fontClass} text-neutral-950`}>
      {/* Oversized Swiss Header */}
      <header className="pb-4 mb-4 border-b-[2.5px] border-neutral-950">
        <h1 className="text-[30px] font-black tracking-tighter uppercase leading-[0.95] text-neutral-950">
          {personal.fullName || 'Your Name'}
        </h1>
        <div className="flex flex-wrap items-end justify-between gap-3 mt-2.5">
          {personal.jobTitle && (
            <p className="text-[12px] font-bold uppercase tracking-wider" style={{ color: accentColor }}>
              {personal.jobTitle}
            </p>
          )}
          {contacts.length > 0 && (
            <div className="text-[9px] font-medium text-neutral-600 flex flex-wrap gap-x-3 gap-y-0.5">
              {contacts.map((c) => (
                <span key={c.key}>{c.label}</span>
              ))}
            </div>
          )}
        </div>
      </header>

      <div className="divide-y divide-neutral-200">
        {summary?.trim() && (
          <section className="py-2.5 grid grid-cols-12 gap-4">
            <div className="col-span-3">
              <SwissLabel accentColor={accentColor}>01 / Profile</SwissLabel>
            </div>
            <div className="col-span-9">
              <p className={`${s.bodyText} text-neutral-800`}>{summary}</p>
            </div>
          </section>
        )}

        {hasItems(experience) && (
          <section className="py-3 grid grid-cols-12 gap-4">
            <div className="col-span-3">
              <SwissLabel accentColor={accentColor}>02 / Experience</SwissLabel>
            </div>
            <div className={`col-span-9 ${s.itemGap}`}>
              {experience.map((exp) => (
                <div key={exp.id} className="print-avoid-break">
                  <div className="flex items-baseline justify-between gap-2">
                    <h3 className="text-[11.5px] font-extrabold text-neutral-950">
                      {exp.role}
                      {exp.company && <span className="font-semibold text-neutral-600"> — {exp.company}</span>}
                    </h3>
                    <span className="text-[9px] font-bold uppercase tracking-wider text-neutral-500 whitespace-nowrap">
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
          <section className="py-3 grid grid-cols-12 gap-4">
            <div className="col-span-3">
              <SwissLabel accentColor={accentColor}>03 / Projects</SwissLabel>
            </div>
            <div className={`col-span-9 ${s.itemGap}`}>
              {projects.map((proj) => (
                <div key={proj.id} className="print-avoid-break">
                  <div className="flex items-baseline justify-between gap-2">
                    <h3 className="text-[10.5px] font-bold text-neutral-950">{proj.name}</h3>
                    {proj.link && <span className="text-[9px] text-neutral-500">{proj.link}</span>}
                  </div>
                  {proj.tech && <p className="text-[9px] font-medium text-neutral-500">{proj.tech}</p>}
                  {proj.description && <p className={`${s.bodyText} text-neutral-700 mt-0.5`}>{proj.description}</p>}
                </div>
              ))}
            </div>
          </section>
        )}

        {hasItems(education) && (
          <section className="py-3 grid grid-cols-12 gap-4 print-avoid-break">
            <div className="col-span-3">
              <SwissLabel accentColor={accentColor}>04 / Education</SwissLabel>
            </div>
            <div className="col-span-9 space-y-2">
              {education.map((edu) => (
                <div key={edu.id} className="flex items-baseline justify-between gap-2">
                  <div>
                    <h3 className="text-[10.5px] font-bold text-neutral-950">{edu.degree}</h3>
                    <p className="text-[9.5px] text-neutral-600">{edu.school}</p>
                  </div>
                  <span className="text-[9px] font-semibold text-neutral-500">
                    {[edu.startDate, edu.endDate].filter(Boolean).join(' – ')}
                  </span>
                </div>
              ))}
            </div>
          </section>
        )}

        {hasItems(skills) && (
          <section className="py-3 grid grid-cols-12 gap-4 print-avoid-break">
            <div className="col-span-3">
              <SwissLabel accentColor={accentColor}>05 / Skills</SwissLabel>
            </div>
            <div className="col-span-9">
              <p className={`${s.bodyText} font-medium text-neutral-800`}>{skills.join('  /  ')}</p>
            </div>
          </section>
        )}

        {(hasItems(certifications) || hasItems(languages) || hasItems(customSection?.items)) && (
          <section className="py-3 grid grid-cols-12 gap-4 print-avoid-break">
            <div className="col-span-3">
              <SwissLabel accentColor={accentColor}>06 / Index</SwissLabel>
            </div>
            <div className={`col-span-9 ${s.bodyText} text-neutral-700 space-y-1`}>
              {certifications.map((c) => (
                <p key={c.id}>
                  <span className="font-bold text-neutral-950">{c.name}</span>
                  {c.year ? ` (${c.year})` : ''}
                </p>
              ))}
              {hasItems(languages) && <p>Languages: {languages.join(', ')}</p>}
              {customSection?.items?.map((item) => (
                <p key={item.id}>
                  <span className="font-bold text-neutral-950">{item.title}</span>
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
