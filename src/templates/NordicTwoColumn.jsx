import ProfileAvatar from './ProfileAvatar';
import { getContactItems, getFontClass, getSpacingTokens, hasItems } from './templateHelpers';

function NordicHeading({ children, accentColor }) {
  return (
    <h2
      className="font-resume-serif text-[11px] font-bold tracking-wide pb-1 mb-2 border-b border-stone-300"
      style={{ color: accentColor }}
    >
      {children}
    </h2>
  );
}

/**
 * Template 10: Nordic Two-Column Visual
 * Soft warm-gray header card with offset square portrait, serif headings, airy two-column layout.
 */
export default function NordicTwoColumn({ resume, accentColor, fontFamily, spacing }) {
  const { personal, summary, experience, education, projects, skills, certifications, languages, customSection } = resume;
  const s = getSpacingTokens(spacing);
  const fontClass = getFontClass(fontFamily);
  const contacts = getContactItems(personal);

  return (
    <div className={`a4-sheet ${s.pagePad} ${fontClass} text-stone-900`}>
      {/* Soft Warm-Gray Header Card with Offset Square Portrait */}
      <header className="bg-stone-100 rounded-xl p-5 mb-5 flex items-center gap-5 border border-stone-200/80">
        <ProfileAvatar
          personal={personal}
          accentColor={accentColor}
          defaultShape="square"
          sizeClass="w-20 h-20"
          className="shadow-sm border border-stone-300/80"
        />
        <div className="flex-1 min-w-0">
          <h1 className="font-resume-serif text-[22px] font-bold text-stone-950 leading-tight">
            {personal.fullName || 'Your Name'}
          </h1>
          {personal.jobTitle && (
            <p className="text-[11.5px] font-semibold mt-1" style={{ color: accentColor }}>
              {personal.jobTitle}
            </p>
          )}
          {contacts.length > 0 && (
            <div className="flex flex-wrap gap-x-3 gap-y-0.5 mt-2 text-[9px] text-stone-600">
              {contacts.map((c) => (
                <span key={c.key}>{c.label}</span>
              ))}
            </div>
          )}
        </div>
      </header>

      <div className="grid grid-cols-12 gap-6">
        {/* Left Airy Column (7 cols) */}
        <div className={`col-span-7 ${s.sectionGap}`}>
          {summary?.trim() && (
            <section>
              <NordicHeading accentColor={accentColor}>Profile</NordicHeading>
              <p className={`${s.bodyText} text-stone-700`}>{summary}</p>
            </section>
          )}

          {hasItems(experience) && (
            <section>
              <NordicHeading accentColor={accentColor}>Experience</NordicHeading>
              <div className={s.itemGap}>
                {experience.map((exp) => (
                  <div key={exp.id} className="print-avoid-break">
                    <div className="flex items-baseline justify-between gap-2">
                      <h3 className="text-[11px] font-bold text-stone-950">{exp.role || 'Role'}</h3>
                      <span className="text-[9px] text-stone-500 whitespace-nowrap">
                        {[exp.startDate, exp.current ? 'Present' : exp.endDate].filter(Boolean).join(' – ')}
                      </span>
                    </div>
                    <p className="text-[9.5px] font-medium text-stone-600">
                      {[exp.company, exp.location].filter(Boolean).join(' · ')}
                    </p>
                    {hasItems(exp.bullets?.filter((b) => b.trim())) && (
                      <ul className={`list-disc pl-4 mt-1 ${s.bulletGap} ${s.bodyText} text-stone-700`}>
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
              <NordicHeading accentColor={accentColor}>Selected Projects</NordicHeading>
              <div className={s.itemGap}>
                {projects.map((proj) => (
                  <div key={proj.id} className="print-avoid-break">
                    <h3 className="text-[10.5px] font-bold text-stone-900">
                      {proj.name}
                      {proj.link && <span className="font-normal text-stone-500 ml-1.5">({proj.link})</span>}
                    </h3>
                    {proj.description && <p className={`${s.bodyText} text-stone-700 mt-0.5`}>{proj.description}</p>}
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>

        {/* Right Airy Column (5 cols) */}
        <aside className={`col-span-5 ${s.sectionGap}`}>
          {hasItems(education) && (
            <section className="print-avoid-break">
              <NordicHeading accentColor={accentColor}>Education</NordicHeading>
              <div className="space-y-2.5">
                {education.map((edu) => (
                  <div key={edu.id}>
                    <h3 className="text-[10.5px] font-bold text-stone-900">{edu.degree}</h3>
                    <p className="text-[9.5px] text-stone-700">{edu.school}</p>
                    <p className="text-[9px] text-stone-500">
                      {[edu.startDate, edu.endDate].filter(Boolean).join(' – ')}
                      {edu.gpa ? ` · GPA ${edu.gpa}` : ''}
                    </p>
                  </div>
                ))}
              </div>
            </section>
          )}

          {hasItems(skills) && (
            <section className="print-avoid-break">
              <NordicHeading accentColor={accentColor}>Skills</NordicHeading>
              <div className="flex flex-wrap gap-1.5">
                {skills.map((skill, idx) => (
                  <span
                    key={idx}
                    className="px-2 py-0.5 rounded bg-stone-100 text-stone-800 border border-stone-200 text-[9px] font-medium"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            </section>
          )}

          {hasItems(certifications) && (
            <section className="print-avoid-break">
              <NordicHeading accentColor={accentColor}>Certifications</NordicHeading>
              <div className="space-y-1.5 text-[9.5px] text-stone-700">
                {certifications.map((cert) => (
                  <div key={cert.id}>
                    <p className="font-semibold text-stone-900">{cert.name}</p>
                    <p className="text-[9px] text-stone-500">
                      {[cert.issuer, cert.year].filter(Boolean).join(' · ')}
                    </p>
                  </div>
                ))}
              </div>
            </section>
          )}

          {hasItems(languages) && (
            <section className="print-avoid-break">
              <NordicHeading accentColor={accentColor}>Languages</NordicHeading>
              <p className="text-[9.5px] text-stone-700">{languages.join(', ')}</p>
            </section>
          )}

          {hasItems(customSection?.items) && (
            <section className="print-avoid-break">
              <NordicHeading accentColor={accentColor}>{customSection.title || 'Notes'}</NordicHeading>
              <div className="space-y-1.5 text-[9.5px]">
                {customSection.items.map((item) => (
                  <div key={item.id}>
                    <p className="font-semibold text-stone-900">{item.title}</p>
                    {item.description && <p className="text-stone-600">{item.description}</p>}
                  </div>
                ))}
              </div>
            </section>
          )}
        </aside>
      </div>
    </div>
  );
}
