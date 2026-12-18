import { getContactItems, getFontClass, getInitials, getSpacingTokens, hasItems, hexToRgba } from './templateHelpers';

function Heading({ children }) {
  return (
    <h2 className="text-[9.5px] font-bold uppercase tracking-[0.14em] text-slate-900 mb-2">
      {children}
    </h2>
  );
}

/**
 * Image 4: Sage Right Sidebar (Free)
 * Top thin accent rule, circular monogram + serif name header, main left column + soft sage-tinted right sidebar.
 */
export default function SageRightSidebar({ resume, accentColor, fontFamily, spacing }) {
  const { personal, summary, experience, education, projects, skills, certifications, languages, customSection } = resume;
  const s = getSpacingTokens(spacing);
  const fontClass = getFontClass(fontFamily);
  const contacts = getContactItems(personal);
  const initials = getInitials(personal.fullName);

  return (
    <div className={`a4-sheet ${fontClass} text-slate-900 flex flex-col`}>
      <div className="h-[3px] w-full" style={{ backgroundColor: accentColor }} />

      {/* Header */}
      <header className="px-[12mm] py-[8mm] flex items-center gap-5 border-b border-slate-200">
        <div
          className="w-16 h-16 rounded-full shrink-0 flex items-center justify-center text-white font-resume-serif font-bold text-[20px]"
          style={{ backgroundColor: accentColor }}
        >
          {initials}
        </div>
        <div>
          <h1 className="font-resume-serif text-[23px] font-bold text-slate-950 leading-tight">
            {personal.fullName || 'Your Name'}
          </h1>
          {personal.jobTitle && (
            <p className="text-[10px] font-bold uppercase tracking-[0.16em] mt-0.5" style={{ color: accentColor }}>
              {personal.jobTitle}
            </p>
          )}
          {contacts.length > 0 && (
            <p className="text-[9px] text-slate-500 mt-1.5">
              {contacts.slice(0, 3).map((c) => c.label).join('   ·   ')}
            </p>
          )}
        </div>
      </header>

      <div className="flex-1 grid grid-cols-12">
        <main className={`col-span-8 px-[12mm] py-[8mm] ${s.sectionGap}`}>
          {summary?.trim() && (
            <section>
              <Heading>Summary</Heading>
              <p className={`${s.bodyText} text-slate-700`}>{summary}</p>
            </section>
          )}

          {hasItems(experience) && (
            <section>
              <Heading>Employment History</Heading>
              <div className={s.itemGap}>
                {experience.map((exp) => (
                  <div key={exp.id} className="print-avoid-break">
                    <h3 className="text-[11px] font-bold text-slate-950">
                      {exp.role}
                      {exp.company ? `, ${exp.company}` : ''}
                    </h3>
                    <p className="text-[9px] italic text-slate-500">
                      {[exp.startDate, exp.current ? 'Till Date' : exp.endDate].filter(Boolean).join(' – ')}
                      {exp.location ? `, ${exp.location}` : ''}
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

          {hasItems(education) && (
            <section className="print-avoid-break">
              <Heading>Education</Heading>
              <div className="space-y-1.5">
                {education.map((edu) => (
                  <div key={edu.id}>
                    <p className="text-[10.5px] font-bold text-slate-950">
                      {edu.school}, {edu.degree}
                    </p>
                    <p className="text-[9px] italic text-slate-500">
                      {[edu.startDate, edu.endDate].filter(Boolean).join(' – ')}
                    </p>
                  </div>
                ))}
              </div>
            </section>
          )}

          {(hasItems(certifications) || hasItems(projects)) && (
            <section className="print-avoid-break">
              <Heading>Certificates &amp; Projects</Heading>
              <div className={`${s.bodyText} text-slate-700 space-y-1`}>
                {certifications.map((c) => (
                  <div key={c.id} className="flex justify-between">
                    <span>{c.name}</span>
                    <span className="text-slate-500">{c.year}</span>
                  </div>
                ))}
                {projects.map((p) => (
                  <p key={p.id}>
                    <span className="font-semibold text-slate-900">{p.name}:</span> {p.description}
                  </p>
                ))}
              </div>
            </section>
          )}
        </main>

        <aside
          className="col-span-4 px-[8mm] py-[8mm] space-y-4"
          style={{ backgroundColor: hexToRgba(accentColor, 0.08) }}
        >
          <div>
            <Heading>Details</Heading>
            <ul className="space-y-1 text-[9px] text-slate-700 break-words">
              {contacts.map((c) => (
                <li key={c.key}>{c.label}</li>
              ))}
            </ul>
          </div>

          {hasItems(skills) && (
            <div>
              <Heading>Skills</Heading>
              <div className="space-y-2">
                {skills.slice(0, 7).map((sk, i) => (
                  <div key={i}>
                    <p className="text-[9px] font-medium text-slate-800 mb-0.5">{sk}</p>
                    <div className="w-full h-1 bg-white/80 rounded-full overflow-hidden">
                      <div className="h-full rounded-full" style={{ width: `${94 - i * 6}%`, backgroundColor: accentColor }} />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {hasItems(languages) && (
            <div>
              <Heading>Language</Heading>
              <div className="space-y-1.5">
                {languages.map((l, i) => (
                  <div key={i}>
                    <p className="text-[9px] text-slate-800 mb-0.5">{l}</p>
                    <div className="w-full h-1 bg-white/80 rounded-full overflow-hidden">
                      <div className="h-full rounded-full" style={{ width: `${92 - i * 14}%`, backgroundColor: accentColor }} />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {hasItems(customSection?.items) && (
            <div>
              <Heading>{customSection.title || 'Notes'}</Heading>
              <div className="space-y-1 text-[9px] text-slate-700">
                {customSection.items.map((item) => (
                  <p key={item.id}>{item.title}</p>
                ))}
              </div>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}
