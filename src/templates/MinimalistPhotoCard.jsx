import ProfileAvatar from './ProfileAvatar';
import { getContactItems, getFontClass, getSpacingTokens, hasItems } from './templateHelpers';

function HairlineHeading({ children, headingText, accentColor }) {
  return (
    <h2
      className={`${headingText} font-bold uppercase tracking-[0.14em] pb-1 mb-2 border-b border-slate-200`}
      style={{ color: accentColor }}
    >
      {children}
    </h2>
  );
}

/**
 * Template 9: Minimalist Photo Card
 * Clean single-column layout with crisp top-right circular avatar and thin hairline dividers.
 */
export default function MinimalistPhotoCard({ resume, accentColor, fontFamily, spacing }) {
  const { personal, summary, experience, education, projects, skills, certifications, languages, customSection } = resume;
  const s = getSpacingTokens(spacing);
  const fontClass = getFontClass(fontFamily);
  const contacts = getContactItems(personal);

  return (
    <div className={`a4-sheet ${s.pagePad} ${fontClass} text-slate-900`}>
      {/* Header with Top-Right Circular Avatar */}
      <header className="flex items-start justify-between gap-4 pb-4 mb-4 border-b border-slate-300">
        <div className="flex-1 min-w-0">
          <h1 className="text-[22px] font-bold tracking-tight text-slate-950 leading-tight">
            {personal.fullName || 'Your Name'}
          </h1>
          {personal.jobTitle && (
            <p className="text-[12px] font-medium mt-0.5" style={{ color: accentColor }}>
              {personal.jobTitle}
            </p>
          )}
          {contacts.length > 0 && (
            <div className="flex flex-wrap gap-x-2.5 gap-y-0.5 mt-2 text-[9.5px] text-slate-600">
              {contacts.map((c, idx) => (
                <span key={c.key}>
                  {idx > 0 && <span className="mr-2.5 text-slate-300">·</span>}
                  {c.label}
                </span>
              ))}
            </div>
          )}
        </div>

        <ProfileAvatar
          personal={personal}
          accentColor={accentColor}
          defaultShape="circle"
          sizeClass="w-16 h-16"
          className="border border-slate-200"
        />
      </header>

      <div className={s.sectionGap}>
        {summary?.trim() && (
          <section>
            <HairlineHeading headingText={s.headingText} accentColor={accentColor}>
              Summary
            </HairlineHeading>
            <p className={`${s.bodyText} text-slate-700`}>{summary}</p>
          </section>
        )}

        {hasItems(experience) && (
          <section>
            <HairlineHeading headingText={s.headingText} accentColor={accentColor}>
              Experience
            </HairlineHeading>
            <div className={s.itemGap}>
              {experience.map((exp) => (
                <div key={exp.id} className="print-avoid-break">
                  <div className="flex items-baseline justify-between gap-2">
                    <h3 className="text-[11.5px] font-bold text-slate-900">
                      {exp.role}
                      {exp.company && <span className="font-medium text-slate-600"> · {exp.company}</span>}
                    </h3>
                    <span className="text-[9.5px] text-slate-500 whitespace-nowrap">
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
            <HairlineHeading headingText={s.headingText} accentColor={accentColor}>
              Projects
            </HairlineHeading>
            <div className={s.itemGap}>
              {projects.map((proj) => (
                <div key={proj.id} className="print-avoid-break">
                  <div className="flex items-baseline justify-between gap-2">
                    <h3 className="text-[11px] font-bold text-slate-900">
                      {proj.name}
                      {proj.tech && <span className="font-normal text-slate-500"> · {proj.tech}</span>}
                    </h3>
                    {proj.link && <span className="text-[9.5px] text-slate-500">{proj.link}</span>}
                  </div>
                  {proj.description && <p className={`${s.bodyText} text-slate-700 mt-0.5`}>{proj.description}</p>}
                </div>
              ))}
            </div>
          </section>
        )}

        {hasItems(education) && (
          <section className="print-avoid-break">
            <HairlineHeading headingText={s.headingText} accentColor={accentColor}>
              Education
            </HairlineHeading>
            <div className={s.itemGap}>
              {education.map((edu) => (
                <div key={edu.id} className="flex items-baseline justify-between gap-2">
                  <div>
                    <h3 className="text-[11px] font-bold text-slate-900">{edu.degree}</h3>
                    <p className="text-[9.5px] text-slate-600">{edu.school}</p>
                  </div>
                  <span className="text-[9.5px] text-slate-500">
                    {[edu.startDate, edu.endDate].filter(Boolean).join(' – ')}
                  </span>
                </div>
              ))}
            </div>
          </section>
        )}

        {hasItems(skills) && (
          <section className="print-avoid-break">
            <HairlineHeading headingText={s.headingText} accentColor={accentColor}>
              Skills
            </HairlineHeading>
            <p className={`${s.bodyText} text-slate-700`}>{skills.join(' · ')}</p>
          </section>
        )}

        {(hasItems(certifications) || hasItems(languages) || hasItems(customSection?.items)) && (
          <section className="print-avoid-break">
            <HairlineHeading headingText={s.headingText} accentColor={accentColor}>
              {customSection?.items?.length ? customSection.title || 'Additional' : 'Additional'}
            </HairlineHeading>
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
