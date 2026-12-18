import ProfileAvatar from './ProfileAvatar';
import { getContactItems, getFontClass, getSpacingTokens, hasItems, hexToRgba } from './templateHelpers';

function StudioSideHeading({ children, accentColor }) {
  return (
    <h2
      className="text-[9.5px] font-extrabold uppercase tracking-[0.14em] pb-1 mb-2 border-b"
      style={{ color: accentColor, borderColor: hexToRgba(accentColor, 0.25) }}
    >
      {children}
    </h2>
  );
}

function StudioMainHeading({ children, headingText, accentColor }) {
  return (
    <h2
      className={`${headingText} font-extrabold uppercase tracking-[0.12em] pb-1 mb-2 border-b-2`}
      style={{ color: '#0f172a', borderColor: accentColor }}
    >
      {children}
    </h2>
  );
}

/**
 * Pro Template: Studio Portrait Split
 * Photo-enabled Pro template with 35% soft-tinted portrait & bio sidebar + 65% structured experience.
 */
export default function StudioPortraitSplit({ resume, accentColor, fontFamily, spacing }) {
  const { personal, summary, experience, education, projects, skills, certifications, languages, customSection } = resume;
  const s = getSpacingTokens(spacing);
  const fontClass = getFontClass(fontFamily);
  const contacts = getContactItems(personal);

  return (
    <div className={`a4-sheet ${fontClass} text-neutral-900 flex`}>
      <aside
        className="w-[35%] shrink-0 px-[8.5mm] py-[12mm] flex flex-col gap-5 border-r border-neutral-200"
        style={{ backgroundColor: hexToRgba(accentColor, 0.07) }}
      >
        <div className="flex flex-col items-start">
          <ProfileAvatar
            personal={personal}
            accentColor={accentColor}
            defaultShape="rounded"
            sizeClass="w-24 h-24"
            className="mb-3 border-2 shadow-sm"
            style={{ borderColor: accentColor }}
          />
          <h1 className="text-[19px] font-black tracking-tight text-neutral-950 leading-tight">
            {personal.fullName || 'Your Name'}
          </h1>
          {personal.jobTitle && (
            <p className="text-[11px] font-semibold mt-1" style={{ color: accentColor }}>
              {personal.jobTitle}
            </p>
          )}
        </div>

        {contacts.length > 0 && (
          <div>
            <StudioSideHeading accentColor={accentColor}>Contact</StudioSideHeading>
            <ul className="space-y-1 text-[9px] text-neutral-700 break-words">
              {contacts.map((c) => (
                <li key={c.key}>{c.label}</li>
              ))}
            </ul>
          </div>
        )}

        {hasItems(skills) && (
          <div>
            <StudioSideHeading accentColor={accentColor}>Skills</StudioSideHeading>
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
          </div>
        )}

        {hasItems(education) && (
          <div>
            <StudioSideHeading accentColor={accentColor}>Education</StudioSideHeading>
            <div className="space-y-2">
              {education.map((edu) => (
                <div key={edu.id}>
                  <p className="text-[10px] font-bold text-neutral-900">{edu.degree}</p>
                  <p className="text-[9px] text-neutral-600">{edu.school}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {hasItems(languages) && (
          <div>
            <StudioSideHeading accentColor={accentColor}>Languages</StudioSideHeading>
            <p className="text-[9px] text-neutral-700">{languages.join(', ')}</p>
          </div>
        )}
      </aside>

      <main className={`w-[65%] px-[10mm] py-[12mm] ${s.sectionGap}`}>
        {summary?.trim() && (
          <section>
            <StudioMainHeading headingText={s.headingText} accentColor={accentColor}>
              About
            </StudioMainHeading>
            <p className={`${s.bodyText} text-neutral-700`}>{summary}</p>
          </section>
        )}

        {hasItems(experience) && (
          <section>
            <StudioMainHeading headingText={s.headingText} accentColor={accentColor}>
              Experience
            </StudioMainHeading>
            <div className={s.itemGap}>
              {experience.map((exp) => (
                <div key={exp.id} className="print-avoid-break">
                  <div className="flex items-baseline justify-between gap-2">
                    <h3 className="text-[11px] font-bold text-neutral-950">{exp.role}</h3>
                    <span className="text-[9px] text-neutral-500 whitespace-nowrap">
                      {[exp.startDate, exp.current ? 'Present' : exp.endDate].filter(Boolean).join(' – ')}
                    </span>
                  </div>
                  <p className="text-[9.5px] font-semibold" style={{ color: accentColor }}>
                    {[exp.company, exp.location].filter(Boolean).join(' · ')}
                  </p>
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
            <StudioMainHeading headingText={s.headingText} accentColor={accentColor}>
              Selected Work
            </StudioMainHeading>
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

        {(hasItems(certifications) || hasItems(customSection?.items)) && (
          <section className="print-avoid-break">
            <StudioMainHeading headingText={s.headingText} accentColor={accentColor}>
              Credentials
            </StudioMainHeading>
            <div className={`${s.bodyText} text-neutral-700 space-y-1`}>
              {certifications.map((c) => (
                <p key={c.id}>
                  <span className="font-semibold text-neutral-900">{c.name}</span>
                  {c.year ? ` (${c.year})` : ''}
                </p>
              ))}
              {customSection?.items?.map((item) => (
                <p key={item.id}>{item.title}</p>
              ))}
            </div>
          </section>
        )}
      </main>
    </div>
  );
}
