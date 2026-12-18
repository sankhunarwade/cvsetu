import { Award, Briefcase, Globe, GraduationCap, Mail, MapPin, Phone, User, Wrench } from 'lucide-react';
import ProfileAvatar from './ProfileAvatar';
import { getFontClass, getSpacingTokens, hasItems } from './templateHelpers';

function DarkSidebarBanner({ icon: Icon, accentColor, children }) {
  return (
    <div className="bg-slate-800/80 px-2.5 py-1 flex items-center justify-center gap-1.5 text-[9.5px] font-bold uppercase tracking-wider text-white mb-2">
      <Icon className="w-3 h-3" style={{ color: accentColor }} />
      <span>{children}</span>
    </div>
  );
}

function LightMainBanner({ icon: Icon, accentColor, children }) {
  return (
    <div className="bg-slate-100 px-3 py-1 flex items-center justify-center gap-1.5 text-[10px] font-extrabold uppercase tracking-wider text-slate-900 mb-2.5">
      <Icon className="w-3.5 h-3.5" style={{ color: accentColor }} />
      <span>{children}</span>
    </div>
  );
}

/**
 * Image 9: Slate Consultant Pro (Pro)
 * Deep dark-slate left sidebar with circular photo, dark icon-banner headings, dot ratings;
 * right white column with light-gray icon-banner section headers.
 */
export default function SlateConsultantPro({ resume, accentColor, fontFamily, spacing }) {
  const { personal, summary, experience, education, projects, skills, certifications, languages, customSection } = resume;
  const s = getSpacingTokens(spacing);
  const fontClass = getFontClass(fontFamily);

  return (
    <div className={`a4-sheet ${fontClass} text-slate-900 flex`}>
      {/* Left 36% Deep Slate Sidebar */}
      <aside className="w-[36%] shrink-0 bg-[#132936] text-white px-[7.5mm] py-[11mm] flex flex-col gap-4">
        <div>
          <h1 className="font-resume-serif text-[20px] font-bold leading-tight text-white">
            {personal.fullName || 'Your Name'}
          </h1>
          {personal.jobTitle && (
            <p className="text-[10.5px] text-slate-300 mt-1 leading-snug">{personal.jobTitle}</p>
          )}
        </div>

        <div className="flex justify-center">
          <ProfileAvatar
            personal={personal}
            accentColor={accentColor}
            defaultShape="circle"
            sizeClass="w-24 h-24"
            className="border-2 border-white/30"
          />
        </div>

        <ul className="space-y-1.5 text-[9px] text-slate-200 break-words">
          {personal.email && (
            <li className="flex items-center gap-2">
              <Mail className="w-3 h-3 shrink-0" style={{ color: accentColor }} />
              <span>{personal.email}</span>
            </li>
          )}
          {personal.phone && (
            <li className="flex items-center gap-2">
              <Phone className="w-3 h-3 shrink-0" style={{ color: accentColor }} />
              <span>{personal.phone}</span>
            </li>
          )}
          {personal.location && (
            <li className="flex items-center gap-2">
              <MapPin className="w-3 h-3 shrink-0" style={{ color: accentColor }} />
              <span>{personal.location}</span>
            </li>
          )}
          {(personal.linkedin || personal.website) && (
            <li className="flex items-center gap-2">
              <Globe className="w-3 h-3 shrink-0" style={{ color: accentColor }} />
              <span>{personal.linkedin || personal.website}</span>
            </li>
          )}
        </ul>

        {summary?.trim() && (
          <div>
            <DarkSidebarBanner icon={User} accentColor={accentColor}>Profile</DarkSidebarBanner>
            <p className="text-[9px] leading-relaxed text-slate-200">{summary}</p>
          </div>
        )}

        {hasItems(languages) && (
          <div>
            <DarkSidebarBanner icon={Globe} accentColor={accentColor}>Languages</DarkSidebarBanner>
            <div className="space-y-1.5 text-[9px]">
              {languages.map((l, idx) => (
                <div key={idx} className="flex items-center justify-between gap-2">
                  <span>{l}</span>
                  <div className="flex gap-1">
                    {[1, 2, 3, 4, 5].map((n) => (
                      <span
                        key={n}
                        className="w-1.5 h-1.5 rounded-full"
                        style={{ backgroundColor: n <= 5 - idx ? '#ffffff' : 'rgba(255,255,255,0.25)' }}
                      />
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {(hasItems(certifications) || hasItems(customSection?.items)) && (
          <div>
            <DarkSidebarBanner icon={Award} accentColor={accentColor}>Awards &amp; Certs</DarkSidebarBanner>
            <div className="space-y-1.5 text-[9px] text-slate-200">
              {certifications.map((c) => (
                <div key={c.id}>
                  <p className="font-semibold text-white">{c.name}</p>
                  {c.year && <p className="text-[8px] text-slate-400">{c.year}</p>}
                </div>
              ))}
              {customSection?.items?.map((item) => (
                <p key={item.id}>{item.title}</p>
              ))}
            </div>
          </div>
        )}
      </aside>

      {/* Right 64% Crisp White Column */}
      <main className={`w-[64%] px-[9.5mm] py-[11mm] ${s.sectionGap}`}>
        {hasItems(experience) && (
          <section>
            <LightMainBanner icon={Briefcase} accentColor={accentColor}>Work Experience</LightMainBanner>
            <div className={s.itemGap}>
              {experience.map((exp) => (
                <div key={exp.id} className="print-avoid-break">
                  <h3 className="text-[11px] font-bold text-slate-950">{exp.company}</h3>
                  <p className="text-[9.5px] font-medium text-slate-700">{exp.role}</p>
                  <p className="text-[8.5px] text-slate-500">
                    {[exp.startDate, exp.current ? 'present' : exp.endDate].filter(Boolean).join(' – ')}
                    {exp.location ? ` | ${exp.location}` : ''}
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
            <LightMainBanner icon={GraduationCap} accentColor={accentColor}>Education</LightMainBanner>
            <div className="space-y-2">
              {education.map((edu) => (
                <div key={edu.id}>
                  <h3 className="text-[10.5px] font-bold text-slate-950">{edu.degree}</h3>
                  <p className="text-[9.5px] text-slate-700">{edu.school}</p>
                  <p className="text-[8.5px] text-slate-500">
                    {[edu.startDate, edu.endDate].filter(Boolean).join(' – ')}
                  </p>
                </div>
              ))}
            </div>
          </section>
        )}

        {hasItems(skills) && (
          <section className="print-avoid-break">
            <LightMainBanner icon={Wrench} accentColor={accentColor}>Skills</LightMainBanner>
            <ul className={`list-disc pl-4 ${s.bulletGap} ${s.bodyText} text-slate-700`}>
              {skills.map((sk, i) => (
                <li key={i}>{sk}</li>
              ))}
            </ul>
          </section>
        )}

        {hasItems(projects) && (
          <section className="print-avoid-break">
            <LightMainBanner icon={Briefcase} accentColor={accentColor}>Projects</LightMainBanner>
            <div className="space-y-1.5 text-[9.5px] text-slate-700">
              {projects.map((p) => (
                <p key={p.id}>
                  <span className="font-bold text-slate-900">{p.name}:</span> {p.description}
                </p>
              ))}
            </div>
          </section>
        )}
      </main>
    </div>
  );
}
