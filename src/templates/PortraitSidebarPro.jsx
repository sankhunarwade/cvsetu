import { Globe, Mail, MapPin, Phone } from 'lucide-react';
import ProfileAvatar from './ProfileAvatar';
import { getFontClass, getSpacingTokens, hasItems, hexToRgba } from './templateHelpers';

function SideTitle({ children }) {
  return (
    <h2 className="text-[9.5px] font-bold uppercase tracking-[0.14em] text-white/75 pb-1 mb-2 border-b border-white/20">
      {children}
    </h2>
  );
}

function MainTitle({ children, headingText, accentColor }) {
  return (
    <h2
      className={`${headingText} font-bold uppercase tracking-[0.11em] pb-1 mb-2.5 border-b-2`}
      style={{ color: accentColor, borderColor: hexToRgba(accentColor, 0.25) }}
    >
      {children}
    </h2>
  );
}

/**
 * Template 7: Portrait Sidebar Pro
 * Dark/accent left 30% sidebar, circular photo with ring border, contact icons, skill progress bars; white 70% right column.
 */
export default function PortraitSidebarPro({ resume, accentColor, fontFamily, spacing }) {
  const { personal, summary, experience, education, projects, skills, certifications, languages, customSection } = resume;
  const s = getSpacingTokens(spacing);
  const fontClass = getFontClass(fontFamily);

  return (
    <div className={`a4-sheet ${fontClass} text-slate-900 flex`}>
      {/* Left 30% Accent Sidebar */}
      <aside
        className="w-[30%] shrink-0 px-[7.5mm] py-[12mm] text-white flex flex-col gap-5"
        style={{ backgroundColor: accentColor }}
      >
        <div className="flex flex-col items-center text-center">
          <ProfileAvatar
            personal={personal}
            accentColor="#ffffff"
            defaultShape="circle"
            sizeClass="w-24 h-24"
            className="ring-4 ring-white/30 mb-3 bg-white/15 text-white"
            style={{ backgroundColor: 'rgba(255,255,255,0.18)', color: '#ffffff' }}
          />
          <h1 className="text-[17px] font-extrabold leading-tight tracking-tight text-white">
            {personal.fullName || 'Your Name'}
          </h1>
          {personal.jobTitle && (
            <p className="text-[10px] font-medium text-white/85 mt-1 leading-snug">{personal.jobTitle}</p>
          )}
        </div>

        {/* Contact with Icons */}
        <div>
          <SideTitle>Contact</SideTitle>
          <ul className="space-y-1.5 text-[9px] text-white/90 break-words">
            {personal.email && (
              <li className="flex items-start gap-1.5">
                <Mail className="w-3 h-3 shrink-0 mt-0.5 text-white/75" />
                <span>{personal.email}</span>
              </li>
            )}
            {personal.phone && (
              <li className="flex items-start gap-1.5">
                <Phone className="w-3 h-3 shrink-0 mt-0.5 text-white/75" />
                <span>{personal.phone}</span>
              </li>
            )}
            {personal.location && (
              <li className="flex items-start gap-1.5">
                <MapPin className="w-3 h-3 shrink-0 mt-0.5 text-white/75" />
                <span>{personal.location}</span>
              </li>
            )}
            {(personal.website || personal.linkedin || personal.github) && (
              <li className="flex items-start gap-1.5">
                <Globe className="w-3 h-3 shrink-0 mt-0.5 text-white/75" />
                <span>{[personal.website, personal.linkedin, personal.github].filter(Boolean).join(' · ')}</span>
              </li>
            )}
          </ul>
        </div>

        {/* Skills with Progress Bars */}
        {hasItems(skills) && (
          <div>
            <SideTitle>Skills</SideTitle>
            <div className="space-y-2">
              {skills.slice(0, 10).map((skill, idx) => {
                const widthPct = Math.max(68, 96 - idx * 3);
                return (
                  <div key={idx}>
                    <div className="flex justify-between text-[9px] font-medium text-white/95 mb-0.5">
                      <span>{skill}</span>
                    </div>
                    <div className="w-full h-1.5 rounded-full bg-white/20 overflow-hidden">
                      <div className="h-full rounded-full bg-white/90" style={{ width: `${widthPct}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {hasItems(languages) && (
          <div>
            <SideTitle>Languages</SideTitle>
            <ul className="space-y-1 text-[9px] text-white/90">
              {languages.map((lang, i) => (
                <li key={i}>{lang}</li>
              ))}
            </ul>
          </div>
        )}

        {hasItems(certifications) && (
          <div>
            <SideTitle>Certifications</SideTitle>
            <div className="space-y-1.5 text-[9px] text-white/90">
              {certifications.map((cert) => (
                <div key={cert.id}>
                  <p className="font-semibold leading-snug">{cert.name}</p>
                  {cert.year && <p className="text-white/70 text-[8.5px]">{cert.year}</p>}
                </div>
              ))}
            </div>
          </div>
        )}
      </aside>

      {/* Right 70% White Column */}
      <main className={`w-[70%] px-[11mm] py-[12mm] ${s.sectionGap}`}>
        {summary?.trim() && (
          <section>
            <MainTitle headingText={s.headingText} accentColor={accentColor}>
              Profile
            </MainTitle>
            <p className={`${s.bodyText} text-slate-700`}>{summary}</p>
          </section>
        )}

        {hasItems(experience) && (
          <section>
            <MainTitle headingText={s.headingText} accentColor={accentColor}>
              Work Experience
            </MainTitle>
            <div className={s.itemGap}>
              {experience.map((exp) => (
                <div key={exp.id} className="print-avoid-break">
                  <div className="flex items-baseline justify-between gap-2">
                    <h3 className="text-[11.5px] font-bold text-slate-950">{exp.role || 'Role'}</h3>
                    <span className="text-[9px] font-medium text-slate-500 whitespace-nowrap">
                      {[exp.startDate, exp.current ? 'Present' : exp.endDate].filter(Boolean).join(' – ')}
                    </span>
                  </div>
                  <p className="text-[10px] font-semibold" style={{ color: accentColor }}>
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
            <MainTitle headingText={s.headingText} accentColor={accentColor}>
              Projects
            </MainTitle>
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

        {hasItems(education) && (
          <section className="print-avoid-break">
            <MainTitle headingText={s.headingText} accentColor={accentColor}>
              Education
            </MainTitle>
            <div className={s.itemGap}>
              {education.map((edu) => (
                <div key={edu.id} className="flex items-baseline justify-between gap-2">
                  <div>
                    <h3 className="text-[10.5px] font-bold text-slate-900">{edu.degree}</h3>
                    <p className="text-[9.5px] text-slate-600">
                      {edu.school}
                      {edu.gpa ? ` · GPA ${edu.gpa}` : ''}
                    </p>
                  </div>
                  <span className="text-[9px] text-slate-500 whitespace-nowrap">
                    {[edu.startDate, edu.endDate].filter(Boolean).join(' – ')}
                  </span>
                </div>
              ))}
            </div>
          </section>
        )}

        {hasItems(customSection?.items) && (
          <section className="print-avoid-break">
            <MainTitle headingText={s.headingText} accentColor={accentColor}>
              {customSection.title || 'Additional'}
            </MainTitle>
            <div className={s.itemGap}>
              {customSection.items.map((item) => (
                <div key={item.id}>
                  <span className="text-[10.5px] font-semibold text-slate-900">{item.title}</span>
                  {item.subtitle && <span className="text-[9px] text-slate-500 ml-2">{item.subtitle}</span>}
                  {item.description && <p className={`${s.bodyText} text-slate-700`}>{item.description}</p>}
                </div>
              ))}
            </div>
          </section>
        )}
      </main>
    </div>
  );
}
