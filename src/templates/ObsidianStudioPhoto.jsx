import { Globe, Mail, MapPin, Phone } from 'lucide-react';
import ProfileAvatar from './ProfileAvatar';
import { getFontClass, getSpacingTokens, hasItems } from './templateHelpers';

function ObsidianSideHeading({ children, accentColor }) {
  return (
    <h2
      className="text-[9.5px] font-bold uppercase tracking-[0.14em] pb-1 mb-2 border-b border-neutral-800"
      style={{ color: accentColor }}
    >
      {children}
    </h2>
  );
}

function ObsidianMainHeading({ children, headingText, accentColor }) {
  return (
    <h2
      className={`${headingText} font-extrabold uppercase tracking-[0.11em] pb-1 mb-2.5 border-b-2`}
      style={{ color: '#09090b', borderColor: accentColor }}
    >
      {children}
    </h2>
  );
}

/**
 * Premium Template 2: Obsidian Studio Photo
 * Black sidebar + orange photo ring + skill meters; crisp white main column.
 */
export default function ObsidianStudioPhoto({ resume, accentColor, fontFamily, spacing }) {
  const { personal, summary, experience, education, projects, skills, certifications, languages, customSection } = resume;
  const s = getSpacingTokens(spacing);
  const fontClass = getFontClass(fontFamily);

  return (
    <div className={`a4-sheet ${fontClass} text-neutral-900 flex`}>
      {/* Black Obsidian Left Sidebar */}
      <aside className="w-[31%] shrink-0 bg-[#09090b] text-white px-[7.5mm] py-[12mm] flex flex-col gap-5">
        <div className="flex flex-col items-center text-center">
          <ProfileAvatar
            personal={personal}
            accentColor={accentColor}
            defaultShape="circle"
            sizeClass="w-24 h-24"
            className="mb-3"
            style={{
              boxShadow: `0 0 0 3px ${accentColor}`,
              backgroundColor: '#18181b',
              color: accentColor,
            }}
          />
          <h1 className="text-[17px] font-extrabold leading-tight text-white">
            {personal.fullName || 'Your Name'}
          </h1>
          {personal.jobTitle && (
            <p className="text-[10px] font-semibold mt-1 leading-snug" style={{ color: accentColor }}>
              {personal.jobTitle}
            </p>
          )}
        </div>

        <div>
          <ObsidianSideHeading accentColor={accentColor}>Contact</ObsidianSideHeading>
          <ul className="space-y-1.5 text-[9px] text-neutral-300 break-words">
            {personal.email && (
              <li className="flex items-start gap-1.5">
                <Mail className="w-3 h-3 shrink-0 mt-0.5" style={{ color: accentColor }} />
                <span>{personal.email}</span>
              </li>
            )}
            {personal.phone && (
              <li className="flex items-start gap-1.5">
                <Phone className="w-3 h-3 shrink-0 mt-0.5" style={{ color: accentColor }} />
                <span>{personal.phone}</span>
              </li>
            )}
            {personal.location && (
              <li className="flex items-start gap-1.5">
                <MapPin className="w-3 h-3 shrink-0 mt-0.5" style={{ color: accentColor }} />
                <span>{personal.location}</span>
              </li>
            )}
            {(personal.website || personal.linkedin || personal.github) && (
              <li className="flex items-start gap-1.5">
                <Globe className="w-3 h-3 shrink-0 mt-0.5" style={{ color: accentColor }} />
                <span>{[personal.website, personal.linkedin, personal.github].filter(Boolean).join(' · ')}</span>
              </li>
            )}
          </ul>
        </div>

        {hasItems(skills) && (
          <div>
            <ObsidianSideHeading accentColor={accentColor}>Skill Meters</ObsidianSideHeading>
            <div className="space-y-2">
              {skills.slice(0, 10).map((skill, idx) => {
                const pct = Math.max(70, 96 - idx * 3);
                return (
                  <div key={idx}>
                    <div className="text-[9px] font-medium text-neutral-200 mb-0.5">{skill}</div>
                    <div className="w-full h-1.5 rounded-full bg-neutral-800 overflow-hidden">
                      <div className="h-full rounded-full" style={{ width: `${pct}%`, backgroundColor: accentColor }} />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {hasItems(languages) && (
          <div>
            <ObsidianSideHeading accentColor={accentColor}>Languages</ObsidianSideHeading>
            <ul className="space-y-1 text-[9px] text-neutral-300">
              {languages.map((l, i) => (
                <li key={i}>{l}</li>
              ))}
            </ul>
          </div>
        )}
      </aside>

      {/* Crisp White Main Column */}
      <main className={`w-[69%] px-[11mm] py-[12mm] ${s.sectionGap}`}>
        {summary?.trim() && (
          <section>
            <ObsidianMainHeading headingText={s.headingText} accentColor={accentColor}>
              Profile
            </ObsidianMainHeading>
            <p className={`${s.bodyText} text-neutral-700`}>{summary}</p>
          </section>
        )}

        {hasItems(experience) && (
          <section>
            <ObsidianMainHeading headingText={s.headingText} accentColor={accentColor}>
              Experience
            </ObsidianMainHeading>
            <div className={s.itemGap}>
              {experience.map((exp) => (
                <div key={exp.id} className="print-avoid-break">
                  <div className="flex items-baseline justify-between gap-2">
                    <h3 className="text-[11.5px] font-bold text-neutral-950">{exp.role}</h3>
                    <span className="text-[9px] font-semibold text-neutral-500 whitespace-nowrap">
                      {[exp.startDate, exp.current ? 'Present' : exp.endDate].filter(Boolean).join(' – ')}
                    </span>
                  </div>
                  <p className="text-[10px] font-semibold" style={{ color: accentColor }}>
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
            <ObsidianMainHeading headingText={s.headingText} accentColor={accentColor}>
              Projects
            </ObsidianMainHeading>
            <div className={s.itemGap}>
              {projects.map((proj) => (
                <div key={proj.id} className="print-avoid-break">
                  <h3 className="text-[10.5px] font-bold text-neutral-900">
                    {proj.name}
                    {proj.link && <span className="font-normal text-neutral-500 ml-1.5">({proj.link})</span>}
                  </h3>
                  {proj.description && <p className={`${s.bodyText} text-neutral-700 mt-0.5`}>{proj.description}</p>}
                </div>
              ))}
            </div>
          </section>
        )}

        {hasItems(education) && (
          <section className="print-avoid-break">
            <ObsidianMainHeading headingText={s.headingText} accentColor={accentColor}>
              Education
            </ObsidianMainHeading>
            <div className="space-y-2">
              {education.map((edu) => (
                <div key={edu.id} className="flex items-baseline justify-between gap-2">
                  <div>
                    <h3 className="text-[10.5px] font-bold text-neutral-900">{edu.degree}</h3>
                    <p className="text-[9.5px] text-neutral-600">{edu.school}</p>
                  </div>
                  <span className="text-[9px] text-neutral-500">
                    {[edu.startDate, edu.endDate].filter(Boolean).join(' – ')}
                  </span>
                </div>
              ))}
            </div>
          </section>
        )}

        {(hasItems(certifications) || hasItems(customSection?.items)) && (
          <section className="print-avoid-break">
            <ObsidianMainHeading headingText={s.headingText} accentColor={accentColor}>
              {customSection?.items?.length ? customSection.title || 'Credentials' : 'Certifications'}
            </ObsidianMainHeading>
            <div className={`${s.bodyText} text-neutral-700 space-y-1`}>
              {certifications.map((c) => (
                <p key={c.id}>
                  <span className="font-semibold text-neutral-900">{c.name}</span>
                  {c.year ? ` (${c.year})` : ''}
                </p>
              ))}
              {customSection?.items?.map((item) => (
                <p key={item.id}>
                  <span className="font-semibold text-neutral-900">{item.title}</span>
                  {item.description ? ` — ${item.description}` : ''}
                </p>
              ))}
            </div>
          </section>
        )}
      </main>
    </div>
  );
}
