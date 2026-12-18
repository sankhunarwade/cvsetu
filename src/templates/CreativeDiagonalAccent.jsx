import ProfileAvatar from './ProfileAvatar';
import { getFontClass, getSpacingTokens, hasItems, hexToRgba } from './templateHelpers';

function AccentHeading({ children, headingText, accentColor }) {
  return (
    <div className="flex items-center gap-2 mb-2">
      <span className="w-4 h-0.5 rounded-full" style={{ backgroundColor: accentColor }} />
      <h2 className={`${headingText} font-extrabold uppercase tracking-[0.12em] text-slate-900`}>
        {children}
      </h2>
    </div>
  );
}

/**
 * Template 11: Creative Diagonal Accent
 * Subtle colored top-corner accent behind a circular portrait, modern headings, social/portfolio links bar.
 */
export default function CreativeDiagonalAccent({ resume, accentColor, fontFamily, spacing }) {
  const { personal, summary, experience, education, projects, skills, certifications, languages, customSection } = resume;
  const s = getSpacingTokens(spacing);
  const fontClass = getFontClass(fontFamily);

  const socialLinks = [personal.website, personal.linkedin, personal.github].filter(Boolean);
  const directContacts = [personal.email, personal.phone, personal.location].filter(Boolean);

  return (
    <div className={`a4-sheet ${fontClass} text-slate-900 relative overflow-hidden`}>
      {/* Top-Corner Diagonal Accent */}
      <div
        className="absolute top-0 left-0 w-[85mm] h-[42mm] pointer-events-none"
        style={{
          background: `linear-gradient(135deg, ${hexToRgba(accentColor, 0.22)} 0%, ${hexToRgba(accentColor, 0.04)} 65%, transparent 100%)`,
          clipPath: 'polygon(0 0, 100% 0, 62% 100%, 0 100%)',
        }}
      />

      <div className={`relative z-10 ${s.pagePad}`}>
        {/* Header */}
        <header className="flex items-center gap-5 mb-4">
          <ProfileAvatar
            personal={personal}
            accentColor={accentColor}
            defaultShape="circle"
            sizeClass="w-20 h-20"
            className="ring-4 ring-white shadow-md"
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
            {directContacts.length > 0 && (
              <p className="text-[9.5px] text-slate-600 mt-1.5">{directContacts.join('  ·  ')}</p>
            )}
          </div>
        </header>

        {/* Social / Portfolio Links Bar */}
        {socialLinks.length > 0 && (
          <div
            className="flex flex-wrap gap-2 px-3 py-1.5 rounded-lg mb-4 text-[9px] font-semibold"
            style={{ backgroundColor: hexToRgba(accentColor, 0.07), color: accentColor }}
          >
            {socialLinks.map((lnk, i) => (
              <span key={i} className="inline-flex items-center gap-1.5">
                {i > 0 && <span className="opacity-40">|</span>}
                <span>{lnk}</span>
              </span>
            ))}
          </div>
        )}

        <div className={s.sectionGap}>
          {summary?.trim() && (
            <section>
              <AccentHeading headingText={s.headingText} accentColor={accentColor}>
                About Me
              </AccentHeading>
              <p className={`${s.bodyText} text-slate-700`}>{summary}</p>
            </section>
          )}

          {hasItems(experience) && (
            <section>
              <AccentHeading headingText={s.headingText} accentColor={accentColor}>
                Experience
              </AccentHeading>
              <div className={s.itemGap}>
                {experience.map((exp) => (
                  <div key={exp.id} className="print-avoid-break">
                    <div className="flex items-baseline justify-between gap-2">
                      <h3 className="text-[11.5px] font-bold text-slate-950">
                        {exp.role}
                        {exp.company && (
                          <span className="font-semibold" style={{ color: accentColor }}>
                            {' '}
                            @ {exp.company}
                          </span>
                        )}
                      </h3>
                      <span className="text-[9px] text-slate-500 whitespace-nowrap">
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
              <AccentHeading headingText={s.headingText} accentColor={accentColor}>
                Featured Work
              </AccentHeading>
              <div className="grid grid-cols-2 gap-3">
                {projects.map((proj) => (
                  <div
                    key={proj.id}
                    className="print-avoid-break p-2.5 rounded-lg border border-slate-200 bg-slate-50/70"
                  >
                    <h3 className="text-[10.5px] font-bold text-slate-900">{proj.name}</h3>
                    {proj.tech && <p className="text-[8.5px] text-slate-500">{proj.tech}</p>}
                    {proj.description && <p className="text-[9.5px] text-slate-700 mt-1">{proj.description}</p>}
                  </div>
                ))}
              </div>
            </section>
          )}

          <div className="grid grid-cols-2 gap-5 print-avoid-break">
            {hasItems(skills) && (
              <section>
                <AccentHeading headingText={s.headingText} accentColor={accentColor}>
                  Skills
                </AccentHeading>
                <div className="flex flex-wrap gap-1.5">
                  {skills.map((skill, idx) => (
                    <span
                      key={idx}
                      className="px-2 py-0.5 rounded-full text-[9px] font-semibold"
                      style={{
                        backgroundColor: hexToRgba(accentColor, 0.09),
                        color: accentColor,
                      }}
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </section>
            )}

            {hasItems(education) && (
              <section>
                <AccentHeading headingText={s.headingText} accentColor={accentColor}>
                  Education
                </AccentHeading>
                <div className="space-y-1.5">
                  {education.map((edu) => (
                    <div key={edu.id}>
                      <h3 className="text-[10.5px] font-bold text-slate-900">{edu.degree}</h3>
                      <p className="text-[9.5px] text-slate-600">
                        {edu.school} ({[edu.startDate, edu.endDate].filter(Boolean).join('–')})
                      </p>
                    </div>
                  ))}
                </div>
              </section>
            )}
          </div>

          {(hasItems(certifications) || hasItems(languages) || hasItems(customSection?.items)) && (
            <section className="print-avoid-break">
              <AccentHeading headingText={s.headingText} accentColor={accentColor}>
                Credentials & More
              </AccentHeading>
              <div className={`${s.bodyText} text-slate-700 space-y-1`}>
                {certifications.map((c) => (
                  <p key={c.id}>
                    <span className="font-semibold text-slate-900">{c.name}</span>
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
    </div>
  );
}
