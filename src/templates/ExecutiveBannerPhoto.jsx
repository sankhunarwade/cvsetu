import ProfileAvatar from './ProfileAvatar';
import { getContactItems, getFontClass, getSpacingTokens, hasItems, hexToRgba } from './templateHelpers';

function SectionBar({ children, headingText, accentColor }) {
  return (
    <h2
      className={`${headingText} font-bold uppercase tracking-[0.12em] pb-1 mb-2 border-b`}
      style={{ color: accentColor, borderColor: hexToRgba(accentColor, 0.25) }}
    >
      {children}
    </h2>
  );
}

/**
 * Template 8: Executive Banner Photo
 * Full-width soft-tinted header with rounded-square portrait on left, bold name/title, structured two-column body.
 */
export default function ExecutiveBannerPhoto({ resume, accentColor, fontFamily, spacing }) {
  const { personal, summary, experience, education, projects, skills, certifications, languages, customSection } = resume;
  const s = getSpacingTokens(spacing);
  const fontClass = getFontClass(fontFamily);
  const contacts = getContactItems(personal);

  return (
    <div className={`a4-sheet ${fontClass} text-slate-900 flex flex-col`}>
      {/* Full-width Soft-Tinted Header */}
      <header
        className="px-[14mm] py-[9mm] border-b flex items-center gap-5"
        style={{
          backgroundColor: hexToRgba(accentColor, 0.08),
          borderColor: hexToRgba(accentColor, 0.2),
        }}
      >
        <ProfileAvatar
          personal={personal}
          accentColor={accentColor}
          defaultShape="rounded"
          sizeClass="w-20 h-20"
          className="border-2 shadow-sm"
          style={{ borderColor: hexToRgba(accentColor, 0.4) }}
        />
        <div className="flex-1 min-w-0">
          <h1 className="text-[23px] font-extrabold tracking-tight text-slate-950 leading-none">
            {personal.fullName || 'Your Name'}
          </h1>
          {personal.jobTitle && (
            <p className="text-[12.5px] font-semibold mt-1" style={{ color: accentColor }}>
              {personal.jobTitle}
            </p>
          )}
          {contacts.length > 0 && (
            <div className="flex flex-wrap gap-x-3 gap-y-0.5 mt-2 text-[9px] text-slate-600">
              {contacts.map((c) => (
                <span key={c.key}>{c.label}</span>
              ))}
            </div>
          )}
        </div>
      </header>

      {/* Two-Column Body */}
      <div className="px-[14mm] py-[10mm] grid grid-cols-12 gap-6 flex-1">
        <div className={`col-span-8 ${s.sectionGap}`}>
          {summary?.trim() && (
            <section>
              <SectionBar headingText={s.headingText} accentColor={accentColor}>
                Executive Summary
              </SectionBar>
              <p className={`${s.bodyText} text-slate-700`}>{summary}</p>
            </section>
          )}

          {hasItems(experience) && (
            <section>
              <SectionBar headingText={s.headingText} accentColor={accentColor}>
                Leadership & Experience
              </SectionBar>
              <div className={s.itemGap}>
                {experience.map((exp) => (
                  <div key={exp.id} className="print-avoid-break">
                    <div className="flex items-baseline justify-between gap-2">
                      <h3 className="text-[11.5px] font-bold text-slate-950">{exp.role || 'Role'}</h3>
                      <span className="text-[9px] text-slate-500 whitespace-nowrap">
                        {[exp.startDate, exp.current ? 'Present' : exp.endDate].filter(Boolean).join(' – ')}
                      </span>
                    </div>
                    <p className="text-[10px] font-semibold text-slate-600">
                      {[exp.company, exp.location].filter(Boolean).join(' · ')}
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

          {hasItems(projects) && (
            <section>
              <SectionBar headingText={s.headingText} accentColor={accentColor}>
                Strategic Projects
              </SectionBar>
              <div className={s.itemGap}>
                {projects.map((proj) => (
                  <div key={proj.id} className="print-avoid-break">
                    <div className="flex items-baseline justify-between gap-2">
                      <h3 className="text-[10.5px] font-bold text-slate-900">{proj.name}</h3>
                      {proj.link && <span className="text-[9px] text-slate-500">{proj.link}</span>}
                    </div>
                    {proj.tech && <p className="text-[9px] text-slate-500">{proj.tech}</p>}
                    {proj.description && <p className={`${s.bodyText} text-slate-700 mt-0.5`}>{proj.description}</p>}
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>

        <aside className={`col-span-4 ${s.sectionGap}`}>
          {hasItems(skills) && (
            <section className="print-avoid-break">
              <SectionBar headingText={s.headingText} accentColor={accentColor}>
                Expertise
              </SectionBar>
              <div className="flex flex-wrap gap-1.5">
                {skills.map((skill, idx) => (
                  <span
                    key={idx}
                    className="px-2 py-0.5 rounded text-[9.5px] font-medium text-slate-800 border border-slate-200 bg-slate-50"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            </section>
          )}

          {hasItems(education) && (
            <section className="print-avoid-break">
              <SectionBar headingText={s.headingText} accentColor={accentColor}>
                Education
              </SectionBar>
              <div className="space-y-2">
                {education.map((edu) => (
                  <div key={edu.id}>
                    <h3 className="text-[10.5px] font-bold text-slate-900">{edu.degree}</h3>
                    <p className="text-[9.5px] text-slate-700">{edu.school}</p>
                    <p className="text-[9px] text-slate-500">
                      {[edu.startDate, edu.endDate].filter(Boolean).join(' – ')}
                    </p>
                  </div>
                ))}
              </div>
            </section>
          )}

          {hasItems(certifications) && (
            <section className="print-avoid-break">
              <SectionBar headingText={s.headingText} accentColor={accentColor}>
                Certifications
              </SectionBar>
              <div className="space-y-1.5 text-[9.5px] text-slate-700">
                {certifications.map((cert) => (
                  <div key={cert.id}>
                    <p className="font-semibold text-slate-900">{cert.name}</p>
                    <p className="text-[9px] text-slate-500">
                      {[cert.issuer, cert.year].filter(Boolean).join(' · ')}
                    </p>
                  </div>
                ))}
              </div>
            </section>
          )}

          {hasItems(languages) && (
            <section className="print-avoid-break">
              <SectionBar headingText={s.headingText} accentColor={accentColor}>
                Languages
              </SectionBar>
              <p className="text-[9.5px] text-slate-700">{languages.join(', ')}</p>
            </section>
          )}

          {hasItems(customSection?.items) && (
            <section className="print-avoid-break">
              <SectionBar headingText={s.headingText} accentColor={accentColor}>
                {customSection.title || 'More'}
              </SectionBar>
              <div className="space-y-1.5 text-[9.5px]">
                {customSection.items.map((item) => (
                  <div key={item.id}>
                    <p className="font-semibold text-slate-900">{item.title}</p>
                    {item.description && <p className="text-slate-600">{item.description}</p>}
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
