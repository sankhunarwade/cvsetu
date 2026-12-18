import { getContactItems, getFontClass, getSpacingTokens, hasItems } from './templateHelpers';

function BannerHeading({ children, accentColor }) {
  return (
    <div className="mb-2">
      <h2 className="text-[11.5px] font-extrabold text-slate-950">{children}</h2>
      <div className="w-7 h-[2.5px] mt-0.5" style={{ backgroundColor: accentColor }} />
    </div>
  );
}

/**
 * Image 10: Dark Banner Pills (Free)
 * Dark textured-look top banner header, clean single-column white body,
 * solid black pill badges for Certificates & Languages, and 2-column Skills with progress bars.
 */
export default function DarkBannerPills({ resume, accentColor, fontFamily, spacing }) {
  const { personal, summary, experience, education, projects, skills, certifications, languages, customSection } = resume;
  const s = getSpacingTokens(spacing);
  const fontClass = getFontClass(fontFamily);
  const contacts = getContactItems(personal);

  return (
    <div className={`a4-sheet ${fontClass} text-slate-900`}>
      {/* Dark Top Banner */}
      <header
        className="px-[14mm] py-[9.5mm] text-white"
        style={{
          background: `linear-gradient(135deg, #0f172a 0%, #1e293b 65%, ${accentColor} 140%)`,
        }}
      >
        <h1 className="text-[24px] font-extrabold tracking-tight leading-none">
          {personal.fullName || 'Your Name'}
        </h1>
        {personal.jobTitle && (
          <p className="text-[12px] italic text-slate-200 mt-1">{personal.jobTitle}</p>
        )}
        {contacts.length > 0 && (
          <div className="flex flex-wrap gap-x-4 gap-y-1 mt-2.5 text-[9px] text-slate-200">
            {contacts.map((c) => (
              <span key={c.key}>{c.label}</span>
            ))}
          </div>
        )}
      </header>

      <div className={`px-[14mm] py-[8mm] ${s.sectionGap}`}>
        {summary?.trim() && (
          <section>
            <BannerHeading accentColor={accentColor}>Profile</BannerHeading>
            <p className={`${s.bodyText} text-slate-700`}>{summary}</p>
          </section>
        )}

        {hasItems(experience) && (
          <section>
            <BannerHeading accentColor={accentColor}>Professional Experience</BannerHeading>
            <div className={s.itemGap}>
              {experience.map((exp) => (
                <div key={exp.id} className="print-avoid-break">
                  <div className="flex items-baseline justify-between gap-2">
                    <h3 className="text-[10.5px] font-bold text-slate-950">
                      {exp.company}
                      {exp.role && <span className="font-normal italic text-slate-700">, {exp.role}</span>}
                    </h3>
                    <span className="text-[9px] text-slate-600 whitespace-nowrap">
                      {[exp.startDate, exp.current ? 'present' : exp.endDate].filter(Boolean).join(' – ')}
                      {exp.location ? ` | ${exp.location}` : ''}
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

        {hasItems(education) && (
          <section className="print-avoid-break">
            <BannerHeading accentColor={accentColor}>Education</BannerHeading>
            <div className="space-y-1.5">
              {education.map((edu) => (
                <div key={edu.id} className="flex items-baseline justify-between gap-2">
                  <p className="text-[10.5px]">
                    <span className="font-bold text-slate-950">{edu.degree}</span>
                    {edu.school && <span className="italic text-slate-700">, {edu.school}</span>}
                  </p>
                  <span className="text-[9px] text-slate-600 whitespace-nowrap">
                    {[edu.startDate, edu.endDate].filter(Boolean).join(' – ')}
                  </span>
                </div>
              ))}
            </div>
          </section>
        )}

        {hasItems(certifications) && (
          <section className="print-avoid-break">
            <BannerHeading accentColor={accentColor}>Certificates</BannerHeading>
            <div className="flex flex-wrap gap-2">
              {certifications.map((c) => (
                <span
                  key={c.id}
                  className="px-3 py-1 rounded bg-slate-950 text-white text-[9.5px] font-semibold"
                >
                  {c.name}
                </span>
              ))}
            </div>
          </section>
        )}

        {hasItems(languages) && (
          <section className="print-avoid-break">
            <BannerHeading accentColor={accentColor}>Languages</BannerHeading>
            <div className="flex flex-wrap gap-2">
              {languages.map((l, i) => (
                <span
                  key={i}
                  className="px-3 py-1 rounded bg-slate-950 text-white text-[9.5px] font-semibold"
                >
                  {l}
                </span>
              ))}
            </div>
          </section>
        )}

        {hasItems(skills) && (
          <section className="print-avoid-break">
            <BannerHeading accentColor={accentColor}>Skills</BannerHeading>
            <div className="grid grid-cols-2 gap-x-6 gap-y-2.5">
              {skills.slice(0, 8).map((sk, idx) => (
                <div key={idx}>
                  <div className="flex items-center justify-between gap-2 text-[9.5px] font-bold text-slate-900 mb-1">
                    <span>{sk}</span>
                    <div className="w-24 h-1 bg-slate-200 overflow-hidden">
                      <div className="h-full bg-slate-950" style={{ width: `${94 - idx * 5}%` }} />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {(hasItems(projects) || hasItems(customSection?.items)) && (
          <section className="print-avoid-break">
            <BannerHeading accentColor={accentColor}>{customSection?.items?.length ? customSection.title || 'Projects' : 'Projects'}</BannerHeading>
            <div className={`${s.bodyText} text-slate-700 space-y-1`}>
              {projects.map((p) => (
                <p key={p.id}>
                  <span className="font-bold text-slate-900">{p.name}:</span> {p.description}
                </p>
              ))}
              {customSection?.items?.map((item) => (
                <p key={item.id}>{item.title}</p>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
