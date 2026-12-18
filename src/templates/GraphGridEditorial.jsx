import ProfileAvatar from './ProfileAvatar';
import { getFontClass, getSpacingTokens, hasItems, hexToRgba } from './templateHelpers';

function PillTitle({ children }) {
  return (
    <div className="inline-block px-3 py-0.5 rounded-full border border-neutral-900 bg-white text-[9.5px] font-extrabold uppercase tracking-wider text-neutral-950 mb-2">
      {children}
    </div>
  );
}

/**
 * Image 6: Graph Grid Editorial (Pro)
 * Subtle graph-paper grid background, pill-bordered section titles, portrait, and rounded bar meters.
 */
export default function GraphGridEditorial({ resume, accentColor, fontFamily, spacing }) {
  const { personal, summary, experience, education, projects, skills, certifications, languages, customSection } = resume;
  const s = getSpacingTokens(spacing);
  const fontClass = getFontClass(fontFamily);

  return (
    <div
      className={`a4-sheet ${s.pagePad} ${fontClass} text-neutral-900`}
      style={{
        backgroundColor: '#faf8f5',
        backgroundImage:
          'linear-gradient(to right, rgba(15,23,42,0.06) 1px, transparent 1px), linear-gradient(to bottom, rgba(15,23,42,0.06) 1px, transparent 1px)',
        backgroundSize: '14px 14px',
      }}
    >
      {/* Top Contact Strip */}
      <header className="grid grid-cols-2 border-y border-neutral-900 py-2 mb-4 text-[9px] font-medium text-neutral-800">
        <div className="pr-3 border-r border-neutral-900">
          <div>{personal.phone || '+1 (000) 000-0000'}</div>
          <div>{personal.email || 'email@example.com'}</div>
        </div>
        <div className="pl-3 text-right">
          <div>{personal.location || 'City, Country'}</div>
          <div>{personal.website || personal.linkedin || ''}</div>
        </div>
      </header>

      {/* Portrait & Oversized Name */}
      <div className="grid grid-cols-12 gap-5 items-center mb-5">
        <div className="col-span-5 flex justify-center">
          <ProfileAvatar
            personal={personal}
            accentColor={accentColor}
            defaultShape="circle"
            sizeClass="w-28 h-28"
            className="border-4 shadow-md"
            style={{ borderColor: accentColor }}
          />
        </div>
        <div className="col-span-7">
          <h1 className="text-[28px] font-black uppercase leading-[0.95] tracking-tight" style={{ color: accentColor }}>
            {personal.fullName || 'Your Name'}
          </h1>
          {summary?.trim() && (
            <p className="text-[9.5px] italic text-neutral-700 mt-2 leading-snug">{summary}</p>
          )}
          {personal.jobTitle && (
            <div className="mt-2.5">
              <PillTitle>{personal.jobTitle}</PillTitle>
            </div>
          )}
        </div>
      </div>

      {/* Two-Column Grid */}
      <div className="grid grid-cols-12 gap-6">
        <div className="col-span-6 space-y-4">
          {hasItems(education) && (
            <section>
              <PillTitle>Education</PillTitle>
              <div className="space-y-2">
                {education.map((edu) => (
                  <div key={edu.id} className="border-b border-neutral-300 pb-1.5 text-[9.5px]">
                    <p className="font-bold text-neutral-950">{edu.degree}</p>
                    <p className="text-neutral-700">{edu.school}</p>
                    <p className="text-[8.5px] text-neutral-500">
                      {[edu.startDate, edu.endDate].filter(Boolean).join(' – ')}
                    </p>
                  </div>
                ))}
              </div>
            </section>
          )}

          {hasItems(experience) && (
            <section>
              <PillTitle>Work Experience</PillTitle>
              <div className="space-y-2.5">
                {experience.map((exp) => (
                  <div key={exp.id} className="print-avoid-break border-b border-neutral-300 pb-2">
                    <p className="text-[10px] font-bold text-neutral-950">{exp.role}</p>
                    <p className="text-[9px] text-neutral-600">
                      {exp.company} · {[exp.startDate, exp.current ? 'Present' : exp.endDate].filter(Boolean).join('–')}
                    </p>
                    {hasItems(exp.bullets?.filter((b) => b.trim())) && (
                      <ul className="list-disc pl-3.5 mt-1 space-y-0.5 text-[9px] text-neutral-700">
                        {exp.bullets.filter((b) => b.trim()).slice(0, 2).map((b, i) => (
                          <li key={i}>{b}</li>
                        ))}
                      </ul>
                    )}
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>

        <div className="col-span-6 space-y-4">
          {hasItems(skills) && (
            <section>
              <PillTitle>Skills</PillTitle>
              <div className="space-y-1.5">
                {skills.slice(0, 8).map((sk, i) => (
                  <div key={i} className="text-[9.5px] border-b border-neutral-300 pb-1">
                    <span className="font-bold text-neutral-900">{sk}</span>
                  </div>
                ))}
              </div>
            </section>
          )}

          {hasItems(languages) && (
            <section>
              <PillTitle>Languages</PillTitle>
              <div className="space-y-2">
                {languages.map((l, i) => (
                  <div key={i} className="grid grid-cols-12 items-center gap-2 text-[9px]">
                    <span className="col-span-5 font-semibold text-neutral-900 truncate">{l}</span>
                    <div className="col-span-7 h-2.5 rounded-full border border-neutral-900 bg-white overflow-hidden p-0.5">
                      <div
                        className="h-full rounded-full"
                        style={{ width: `${92 - i * 14}%`, backgroundColor: hexToRgba(accentColor, 0.75) }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {(hasItems(projects) || hasItems(certifications) || hasItems(customSection?.items)) && (
            <section>
              <PillTitle>Highlights</PillTitle>
              <div className={`${s.bodyText} text-neutral-700 space-y-1`}>
                {projects.map((p) => (
                  <p key={p.id}>
                    <span className="font-bold text-neutral-950">{p.name}:</span> {p.description}
                  </p>
                ))}
                {certifications.map((c) => (
                  <p key={c.id}>• {c.name}</p>
                ))}
                {customSection?.items?.map((item) => (
                  <p key={item.id}>{item.title}</p>
                ))}
              </div>
            </section>
          )}
        </div>
      </div>
    </div>
  );
}
