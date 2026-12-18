import ProfileAvatar from './ProfileAvatar';
import { getContactItems, getFontClass, getSpacingTokens, hasItems, hexToRgba } from './templateHelpers';

function SegmentedBar({ count = 4, accentColor }) {
  return (
    <div className="grid grid-cols-5 gap-1 mt-1">
      {[1, 2, 3, 4, 5].map((n) => (
        <span
          key={n}
          className="h-1 rounded-full"
          style={{ backgroundColor: n <= count ? accentColor : hexToRgba(accentColor, 0.2) }}
        />
      ))}
    </div>
  );
}

/**
 * Image 8: Organic Wave Portrait (Free)
 * Top-right portrait framed by subtle organic wave shapes, bold left header, and segmented skill bars.
 */
export default function OrganicWavePortrait({ resume, accentColor, fontFamily, spacing }) {
  const { personal, summary, experience, education, projects, skills, certifications, languages, customSection } = resume;
  const s = getSpacingTokens(spacing);
  const fontClass = getFontClass(fontFamily);
  const contacts = getContactItems(personal);

  return (
    <div
      className={`a4-sheet ${s.pagePad} ${fontClass} text-slate-900 relative overflow-hidden`}
      style={{ backgroundColor: hexToRgba(accentColor, 0.03) }}
    >
      {/* Decorative Organic Corner Blob */}
      <div
        className="pointer-events-none absolute -top-10 -right-10 w-52 h-52 rounded-full opacity-20"
        style={{ backgroundColor: accentColor }}
      />
      <div
        className="pointer-events-none absolute -bottom-16 -left-12 w-56 h-56 rounded-full opacity-15"
        style={{ backgroundColor: accentColor }}
      />

      <div className="relative z-10">
        {/* Header */}
        <header className="grid grid-cols-12 gap-4 items-center mb-5">
          <div className="col-span-8">
            <h1 className="text-[26px] font-black leading-[1.05] tracking-tight" style={{ color: accentColor }}>
              {personal.fullName || 'Your Name'}
            </h1>
            {personal.jobTitle && (
              <p className="text-[13px] font-bold text-slate-900 mt-1">{personal.jobTitle}</p>
            )}
            {summary?.trim() && (
              <p className={`${s.bodyText} text-slate-700 mt-2`}>{summary}</p>
            )}
          </div>
          <div className="col-span-4 flex justify-end">
            <ProfileAvatar
              personal={personal}
              accentColor={accentColor}
              defaultShape="circle"
              sizeClass="w-24 h-24"
              className="shadow-lg border-4 border-white"
            />
          </div>
        </header>

        {/* Two-Column Body */}
        <div className="grid grid-cols-12 gap-6">
          <div className={`col-span-8 ${s.sectionGap}`}>
            {hasItems(experience) && (
              <section>
                <h2 className="text-[12px] font-extrabold mb-2" style={{ color: accentColor }}>
                  Employment History
                </h2>
                <div className={s.itemGap}>
                  {experience.map((exp) => (
                    <div key={exp.id} className="print-avoid-break">
                      <h3 className="text-[10.5px] font-bold text-slate-950">
                        {exp.role}
                        {exp.company ? ` at ${exp.company}` : ''}
                      </h3>
                      <p className="text-[8.5px] font-semibold uppercase tracking-wider" style={{ color: accentColor }}>
                        {[exp.startDate, exp.current ? 'Present' : exp.endDate].filter(Boolean).join(' – ')}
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
                <h2 className="text-[12px] font-extrabold mb-2" style={{ color: accentColor }}>
                  Education
                </h2>
                <div className="space-y-1.5">
                  {education.map((edu) => (
                    <div key={edu.id}>
                      <h3 className="text-[10.5px] font-bold text-slate-950">
                        {edu.degree} — {edu.school}
                      </h3>
                      <p className="text-[8.5px] uppercase tracking-wider" style={{ color: accentColor }}>
                        {[edu.startDate, edu.endDate].filter(Boolean).join(' – ')}
                      </p>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {hasItems(projects) && (
              <section>
                <h2 className="text-[12px] font-extrabold mb-1.5" style={{ color: accentColor }}>
                  Projects
                </h2>
                <div className={s.itemGap}>
                  {projects.map((p) => (
                    <div key={p.id}>
                      <h3 className="text-[10.5px] font-bold text-slate-900">{p.name}</h3>
                      {p.description && <p className={`${s.bodyText} text-slate-700`}>{p.description}</p>}
                    </div>
                  ))}
                </div>
              </section>
            )}
          </div>

          <aside className="col-span-4 space-y-4">
            {contacts.length > 0 && (
              <section>
                <h2 className="text-[11px] font-extrabold mb-1.5" style={{ color: accentColor }}>
                  Details
                </h2>
                <ul className="space-y-1 text-[9px] text-slate-700 break-words">
                  {contacts.map((c) => (
                    <li key={c.key}>{c.label}</li>
                  ))}
                </ul>
              </section>
            )}

            {hasItems(skills) && (
              <section>
                <h2 className="text-[11px] font-extrabold mb-1.5" style={{ color: accentColor }}>
                  Skills
                </h2>
                <div className="space-y-2">
                  {skills.slice(0, 7).map((sk, i) => (
                    <div key={i}>
                      <p className="text-[9px] font-semibold text-slate-800">{sk}</p>
                      <SegmentedBar count={i < 3 ? 5 : 4} accentColor={accentColor} />
                    </div>
                  ))}
                </div>
              </section>
            )}

            {(hasItems(certifications) || hasItems(languages) || hasItems(customSection?.items)) && (
              <section>
                <h2 className="text-[11px] font-extrabold mb-1.5" style={{ color: accentColor }}>
                  Credentials
                </h2>
                <div className="text-[9px] text-slate-700 space-y-1">
                  {certifications.map((c) => (
                    <p key={c.id} className="font-semibold text-slate-900">
                      {c.name}
                    </p>
                  ))}
                  {hasItems(languages) && <p>Languages: {languages.join(', ')}</p>}
                  {customSection?.items?.map((item) => (
                    <p key={item.id}>{item.title}</p>
                  ))}
                </div>
              </section>
            )}
          </aside>
        </div>
      </div>
    </div>
  );
}
