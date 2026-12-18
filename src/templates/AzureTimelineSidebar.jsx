import { Globe, Mail, MapPin, Phone } from 'lucide-react';
import ProfileAvatar from './ProfileAvatar';
import { getFontClass, getSpacingTokens, hasItems } from './templateHelpers';

function RightHeading({ children, accentColor }) {
  return (
    <h2
      className="text-[11px] font-bold uppercase tracking-[0.08em] pb-1 mb-2.5 border-b"
      style={{ color: accentColor, borderColor: '#e2e8f0' }}
    >
      {children}
    </h2>
  );
}

/**
 * Image 2: Azure Timeline Sidebar (Pro)
 * Full-bleed portrait top-left above vivid accent sidebar with white icon pills & skill % bars;
 * right white column with connected vertical timeline nodes.
 */
export default function AzureTimelineSidebar({ resume, accentColor, fontFamily, spacing }) {
  const { personal, summary, experience, education, projects, skills, certifications, languages, customSection } = resume;
  const s = getSpacingTokens(spacing);
  const fontClass = getFontClass(fontFamily);

  return (
    <div className={`a4-sheet ${fontClass} text-slate-900 flex`}>
      {/* Left 32% Portrait + Accent Sidebar */}
      <aside className="w-[32%] shrink-0 flex flex-col text-white" style={{ backgroundColor: accentColor }}>
        {/* Portrait Header Box */}
        <div className="bg-neutral-900 p-3 flex items-center justify-center">
          <ProfileAvatar
            personal={personal}
            accentColor={accentColor}
            defaultShape="rounded"
            sizeClass="w-full h-36"
            className="rounded-md"
          />
        </div>

        <div className="p-[6.5mm] flex-1 flex flex-col gap-4">
          <div>
            <h1 className="text-[18px] font-extrabold uppercase leading-tight tracking-tight">
              {personal.fullName || 'Your Name'}
            </h1>
            {personal.jobTitle && <p className="text-[10.5px] text-white/90 mt-1">{personal.jobTitle}</p>}
          </div>

          <ul className="space-y-2 text-[9px] text-white/95 break-words">
            {personal.phone && (
              <li className="flex items-center gap-2">
                <span className="w-5 h-5 rounded-full bg-white text-slate-900 flex items-center justify-center shrink-0">
                  <Phone className="w-2.5 h-2.5" />
                </span>
                <span>{personal.phone}</span>
              </li>
            )}
            {personal.email && (
              <li className="flex items-center gap-2">
                <span className="w-5 h-5 rounded-full bg-white text-slate-900 flex items-center justify-center shrink-0">
                  <Mail className="w-2.5 h-2.5" />
                </span>
                <span>{personal.email}</span>
              </li>
            )}
            {personal.location && (
              <li className="flex items-center gap-2">
                <span className="w-5 h-5 rounded-full bg-white text-slate-900 flex items-center justify-center shrink-0">
                  <MapPin className="w-2.5 h-2.5" />
                </span>
                <span>{personal.location}</span>
              </li>
            )}
            {(personal.website || personal.linkedin) && (
              <li className="flex items-center gap-2">
                <span className="w-5 h-5 rounded-full bg-white text-slate-900 flex items-center justify-center shrink-0">
                  <Globe className="w-2.5 h-2.5" />
                </span>
                <span>{personal.website || personal.linkedin}</span>
              </li>
            )}
          </ul>

          {hasItems(skills) && (
            <div>
              <h2 className="text-[10px] font-bold uppercase tracking-wider border-b border-white/30 pb-1 mb-2">
                Skills
              </h2>
              <div className="space-y-1.5">
                {skills.slice(0, 8).map((sk, i) => {
                  const pct = Math.max(60, 95 - i * 5);
                  return (
                    <div key={i} className="grid grid-cols-12 items-center gap-1.5 text-[8.5px]">
                      <span className="col-span-5 truncate">{sk}</span>
                      <div className="col-span-5 h-1.5 bg-white/30 rounded-full overflow-hidden">
                        <div className="h-full bg-white rounded-full" style={{ width: `${pct}%` }} />
                      </div>
                      <span className="col-span-2 text-right">{pct}%</span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {hasItems(languages) && (
            <div>
              <h2 className="text-[10px] font-bold uppercase tracking-wider border-b border-white/30 pb-1 mb-1.5">
                Language
              </h2>
              <p className="text-[9px] text-white/90">{languages.join(', ')}</p>
            </div>
          )}
        </div>
      </aside>

      {/* Right 68% White Column with Connected Timeline */}
      <main className={`w-[68%] px-[10mm] py-[11mm] ${s.sectionGap}`}>
        {summary?.trim() && (
          <section>
            <RightHeading accentColor={accentColor}>Summary</RightHeading>
            <p className={`${s.bodyText} text-slate-700`}>{summary}</p>
          </section>
        )}

        {hasItems(experience) && (
          <section>
            <RightHeading accentColor={accentColor}>Work Experience</RightHeading>
            <div className="relative pl-4 space-y-3">
              <div className="absolute left-[4px] top-1.5 bottom-1.5 w-[1.5px]" style={{ backgroundColor: accentColor }} />
              {experience.map((exp) => (
                <div key={exp.id} className="relative print-avoid-break">
                  <span
                    className="absolute -left-4 top-1 w-2.5 h-2.5 rounded-full border-2 bg-white"
                    style={{ borderColor: accentColor }}
                  />
                  <p className="text-[9px] font-medium text-slate-500">
                    {[exp.startDate, exp.current ? 'Present' : exp.endDate].filter(Boolean).join(' – ')}
                  </p>
                  <div className="flex items-baseline justify-between gap-2">
                    <h3 className="text-[10.5px] font-bold text-slate-950">
                      {exp.role} {exp.company ? `- ${exp.company}` : ''}
                    </h3>
                    {exp.location && <span className="text-[8.5px] font-semibold text-slate-600">{exp.location}</span>}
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
            <RightHeading accentColor={accentColor}>Education</RightHeading>
            <div className="relative pl-4 space-y-2">
              <div className="absolute left-[4px] top-1.5 bottom-1.5 w-[1.5px]" style={{ backgroundColor: accentColor }} />
              {education.map((edu) => (
                <div key={edu.id} className="relative">
                  <span
                    className="absolute -left-4 top-1 w-2.5 h-2.5 rounded-full border-2 bg-white"
                    style={{ borderColor: accentColor }}
                  />
                  <p className="text-[9px] text-slate-500">
                    {[edu.startDate, edu.endDate].filter(Boolean).join(' – ')}
                  </p>
                  <h3 className="text-[10.5px] font-bold text-slate-950">
                    {edu.school} — {edu.degree}
                  </h3>
                </div>
              ))}
            </div>
          </section>
        )}

        {(hasItems(certifications) || hasItems(projects) || hasItems(customSection?.items)) && (
          <section className="print-avoid-break">
            <RightHeading accentColor={accentColor}>Certificates &amp; Highlights</RightHeading>
            <div className={`${s.bodyText} text-slate-700 space-y-1`}>
              {certifications.map((c) => (
                <div key={c.id} className="flex justify-between">
                  <span className="font-semibold text-slate-900">{c.name}</span>
                  <span className="text-[9px] text-slate-500">{c.year}</span>
                </div>
              ))}
              {projects.map((p) => (
                <p key={p.id}>
                  <span className="font-semibold text-slate-900">{p.name}:</span> {p.description}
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
