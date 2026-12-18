import { getContactItems, getFontClass, getSpacingTokens, hasItems, hexToRgba } from './templateHelpers';

function PitchHeading({ children, headingText, accentColor }) {
  return (
    <h2
      className={`${headingText} font-extrabold uppercase tracking-[0.12em] mb-2 flex items-center gap-2`}
      style={{ color: accentColor }}
    >
      <span>{children}</span>
      <span className="flex-1 h-px bg-neutral-200" />
    </h2>
  );
}

/**
 * Premium Template 5: Startup Founder Pitch
 * Orange-to-black top strip + KPI cards + bento skills.
 */
export default function StartupFounderPitch({ resume, accentColor, fontFamily, spacing }) {
  const { personal, summary, experience, education, projects, skills, certifications, languages, customSection } = resume;
  const s = getSpacingTokens(spacing);
  const fontClass = getFontClass(fontFamily);
  const contacts = getContactItems(personal);

  return (
    <div className={`a4-sheet ${fontClass} text-neutral-900`}>
      {/* Orange-to-Black Top Strip */}
      <div
        className="h-[4mm] w-full"
        style={{ background: `linear-gradient(90deg, ${accentColor} 0%, #09090b 100%)` }}
      />

      <div className={s.pagePad}>
        <header className="flex flex-wrap items-start justify-between gap-4 pb-3.5 mb-3.5 border-b border-neutral-200">
          <div>
            <h1 className="text-[24px] font-black tracking-tight text-neutral-950 leading-none">
              {personal.fullName || 'Your Name'}
            </h1>
            {personal.jobTitle && (
              <p className="text-[12px] font-bold mt-1" style={{ color: accentColor }}>
                {personal.jobTitle}
              </p>
            )}
          </div>
          {contacts.length > 0 && (
            <div className="text-right text-[9px] text-neutral-600 space-y-0.5">
              {contacts.slice(0, 4).map((c) => (
                <div key={c.key}>{c.label}</div>
              ))}
            </div>
          )}
        </header>

        {/* KPI Cards */}
        <div className="grid grid-cols-3 gap-2.5 mb-4 print-avoid-break">
          <div className="p-2.5 rounded-xl bg-neutral-950 text-white">
            <p className="text-[8px] font-bold uppercase tracking-wider text-neutral-400">Track Record</p>
            <p className="text-[12px] font-extrabold mt-0.5" style={{ color: accentColor }}>
              {experience.length || 1}+ Ventures / Roles
            </p>
          </div>
          <div
            className="p-2.5 rounded-xl border"
            style={{ backgroundColor: hexToRgba(accentColor, 0.08), borderColor: hexToRgba(accentColor, 0.25) }}
          >
            <p className="text-[8px] font-bold uppercase tracking-wider text-neutral-500">Shipped</p>
            <p className="text-[12px] font-extrabold text-neutral-950 mt-0.5">
              {projects.length || 2}+ Key Launches
            </p>
          </div>
          <div className="p-2.5 rounded-xl bg-neutral-100 border border-neutral-200">
            <p className="text-[8px] font-bold uppercase tracking-wider text-neutral-500">Capabilities</p>
            <p className="text-[12px] font-extrabold text-neutral-950 mt-0.5">
              {skills.length || 6}+ Core Skills
            </p>
          </div>
        </div>

        <div className={s.sectionGap}>
          {summary?.trim() && (
            <section>
              <PitchHeading headingText={s.headingText} accentColor={accentColor}>
                Thesis & Bio
              </PitchHeading>
              <p className={`${s.bodyText} text-neutral-700`}>{summary}</p>
            </section>
          )}

          {hasItems(experience) && (
            <section>
              <PitchHeading headingText={s.headingText} accentColor={accentColor}>
                Operating Experience
              </PitchHeading>
              <div className={s.itemGap}>
                {experience.map((exp) => (
                  <div key={exp.id} className="print-avoid-break">
                    <div className="flex items-baseline justify-between gap-2">
                      <h3 className="text-[11.5px] font-bold text-neutral-950">
                        {exp.role}
                        {exp.company && <span className="font-semibold text-neutral-600"> · {exp.company}</span>}
                      </h3>
                      <span className="text-[9px] font-medium text-neutral-500 whitespace-nowrap">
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

          {/* Bento Skills & Projects */}
          <div className="grid grid-cols-12 gap-4 print-avoid-break">
            {hasItems(skills) && (
              <section className="col-span-5 p-3 rounded-xl bg-neutral-50 border border-neutral-200">
                <PitchHeading headingText={s.headingText} accentColor={accentColor}>
                  Bento Stack
                </PitchHeading>
                <div className="flex flex-wrap gap-1">
                  {skills.map((sk, i) => (
                    <span
                      key={i}
                      className="px-2 py-0.5 rounded bg-white border border-neutral-200 text-[9px] font-semibold text-neutral-800"
                    >
                      {sk}
                    </span>
                  ))}
                </div>
              </section>
            )}

            {hasItems(projects) && (
              <section className="col-span-7 p-3 rounded-xl bg-neutral-50 border border-neutral-200">
                <PitchHeading headingText={s.headingText} accentColor={accentColor}>
                  Launches & Builds
                </PitchHeading>
                <div className="space-y-1.5">
                  {projects.map((proj) => (
                    <div key={proj.id}>
                      <p className="text-[10px] font-bold text-neutral-900">{proj.name}</p>
                      {proj.description && <p className="text-[9px] text-neutral-600">{proj.description}</p>}
                    </div>
                  ))}
                </div>
              </section>
            )}
          </div>

          {(hasItems(education) || hasItems(certifications) || hasItems(languages) || hasItems(customSection?.items)) && (
            <section className="print-avoid-break">
              <PitchHeading headingText={s.headingText} accentColor={accentColor}>
                Education & Credentials
              </PitchHeading>
              <div className={`${s.bodyText} text-neutral-700 space-y-1`}>
                {education.map((edu) => (
                  <p key={edu.id}>
                    <span className="font-bold text-neutral-900">{edu.degree}</span> — {edu.school}
                  </p>
                ))}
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
    </div>
  );
}
