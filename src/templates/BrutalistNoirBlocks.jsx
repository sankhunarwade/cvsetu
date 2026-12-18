import ProfileAvatar from './ProfileAvatar';
import { getFontClass, getSpacingTokens, hasItems } from './templateHelpers';

function SquareMeter({ filled = 4, accentColor }) {
  return (
    <div className="flex gap-1">
      {[1, 2, 3, 4, 5].map((n) => (
        <span
          key={n}
          className="w-2.5 h-2.5 border border-neutral-950"
          style={{ backgroundColor: n <= filled ? accentColor : 'transparent' }}
        />
      ))}
    </div>
  );
}

/**
 * Image 7: Brutalist Noir Blocks (Pro)
 * High-contrast black & warm-cream editorial poster blocks, square portrait, and boxed square skill meters.
 */
export default function BrutalistNoirBlocks({ resume, accentColor, fontFamily, spacing }) {
  const { personal, summary, experience, education, projects, skills, certifications, languages, customSection } = resume;
  const s = getSpacingTokens(spacing);
  const fontClass = getFontClass(fontFamily);

  return (
    <div className={`a4-sheet ${fontClass} text-neutral-950 flex flex-col`} style={{ backgroundColor: '#f5efe6' }}>
      {/* Top Noir Strip */}
      <div className="bg-neutral-950 text-white px-[10mm] py-2 flex justify-between text-[8.5px] font-bold uppercase tracking-[0.2em]">
        <span>Resume</span>
        <span>×</span>
        <span>{personal.jobTitle || 'Portfolio'}</span>
        <span>×</span>
        <span>Resume</span>
      </div>

      {/* Header Block */}
      <header className="px-[10mm] py-[7mm] grid grid-cols-12 gap-4 items-center border-b-4 border-neutral-950">
        <div className="col-span-4 text-[9px] space-y-0.5 text-neutral-700">
          <div>{personal.location}</div>
          <div>{personal.phone}</div>
          <div className="font-semibold text-neutral-950">{personal.email}</div>
          {personal.website && <div>{personal.website}</div>}
        </div>
        <div className="col-span-8 text-right">
          {personal.jobTitle && (
            <span className="inline-block px-2.5 py-0.5 border border-neutral-950 bg-white text-[9px] font-bold mb-1.5">
              {personal.jobTitle}
            </span>
          )}
          <h1 className="text-[28px] font-black tracking-tight leading-[0.95] text-neutral-950">
            {personal.fullName || 'Your Name'}
          </h1>
        </div>
      </header>

      {/* Dark About + Square Portrait Band */}
      <section className="mx-[10mm] my-4 grid grid-cols-12 gap-4 items-center">
        <div className="col-span-9 bg-neutral-950 text-white p-4">
          <div className="text-[8.5px] font-bold uppercase tracking-[0.2em] mb-1" style={{ color: accentColor }}>
            About Me
          </div>
          <p className="text-[9.5px] leading-relaxed text-neutral-200">
            {summary || 'Results-driven professional focused on delivering high-impact products and clean execution.'}
          </p>
        </div>
        <div className="col-span-3 flex justify-end">
          <ProfileAvatar
            personal={personal}
            accentColor={accentColor}
            defaultShape="square"
            sizeClass="w-24 h-24"
            className="border-2 border-neutral-950"
          />
        </div>
      </section>

      {/* Main Content */}
      <div className="px-[10mm] pb-4 grid grid-cols-12 gap-6 flex-1">
        <div className="col-span-7 space-y-4">
          {hasItems(experience) && (
            <section>
              <h2 className="text-[12px] font-black uppercase tracking-wider mb-2 border-b-2 border-neutral-950 pb-0.5">
                Experiences
              </h2>
              <div className="space-y-2.5">
                {experience.map((exp) => (
                  <div key={exp.id} className="print-avoid-break">
                    <div className="flex justify-between text-[10.5px] font-extrabold">
                      <span>{exp.role}</span>
                      <span className="text-[9px] font-semibold text-neutral-600">
                        {[exp.startDate, exp.current ? 'Present' : exp.endDate].filter(Boolean).join('–')}
                      </span>
                    </div>
                    <p className="text-[9px] font-semibold" style={{ color: accentColor }}>
                      {exp.company}
                    </p>
                    {hasItems(exp.bullets?.filter((b) => b.trim())) && (
                      <ul className="list-disc pl-3.5 mt-1 space-y-0.5 text-[9px] text-neutral-800">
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

          {hasItems(education) && (
            <section>
              <h2 className="text-[12px] font-black uppercase tracking-wider mb-2 border-b-2 border-neutral-950 pb-0.5">
                Education
              </h2>
              <div className="space-y-1.5">
                {education.map((edu) => (
                  <div key={edu.id}>
                    <p className="text-[10px] font-bold">{edu.degree}</p>
                    <p className="text-[9px] text-neutral-700">
                      {edu.school} ({[edu.startDate, edu.endDate].filter(Boolean).join('–')})
                    </p>
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>

        <aside className="col-span-5 space-y-4 border-l-2 border-neutral-950 pl-4">
          {hasItems(languages) && (
            <section>
              <h2 className="text-[12px] font-black uppercase tracking-wider mb-2">Languages</h2>
              <div className="space-y-1.5">
                {languages.map((l, i) => (
                  <div key={i} className="flex items-center justify-between gap-2 text-[9px] font-semibold">
                    <span className="truncate">{l}</span>
                    <SquareMeter filled={Math.max(3, 5 - i)} accentColor={accentColor} />
                  </div>
                ))}
              </div>
            </section>
          )}

          {hasItems(skills) && (
            <section>
              <h2 className="text-[12px] font-black uppercase tracking-wider mb-2">Skills</h2>
              <div className="space-y-1.5">
                {skills.slice(0, 7).map((sk, i) => (
                  <div key={i} className="flex items-center justify-between gap-2 text-[9px] font-semibold">
                    <span className="truncate">{sk}</span>
                    <SquareMeter filled={i < 3 ? 5 : 4} accentColor={accentColor} />
                  </div>
                ))}
              </div>
            </section>
          )}

          {(hasItems(projects) || hasItems(certifications) || hasItems(customSection?.items)) && (
            <section>
              <h2 className="text-[12px] font-black uppercase tracking-wider mb-1.5">Highlights</h2>
              <div className={`${s.bodyText} text-neutral-800 space-y-1`}>
                {projects.map((p) => (
                  <p key={p.id}>
                    <span className="font-bold">{p.name}:</span> {p.description}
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
        </aside>
      </div>

      {/* Bottom Noir Strip */}
      <div className="bg-neutral-950 text-white px-[10mm] py-2 flex justify-between text-[8.5px] font-bold uppercase tracking-[0.2em]">
        <span>Resume</span>
        <span>{personal.fullName || 'Resumova'}</span>
        <span>Resume</span>
      </div>
    </div>
  );
}
