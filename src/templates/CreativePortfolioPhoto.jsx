import ProfileAvatar from './ProfileAvatar';
import { getFontClass, getSpacingTokens, hasItems, hexToRgba } from './templateHelpers';

function PortfolioHeading({ children, headingText, accentColor }) {
  return (
    <h2
      className={`${headingText} font-extrabold uppercase tracking-[0.14em] mb-2`}
      style={{ color: accentColor }}
    >
      {children}
    </h2>
  );
}

/**
 * Premium Template 6: Creative Portfolio Grid Photo
 * Asymmetric portrait card + pill tags + portfolio links.
 */
export default function CreativePortfolioPhoto({ resume, accentColor, fontFamily, spacing }) {
  const { personal, summary, experience, education, projects, skills, certifications, languages, customSection } = resume;
  const s = getSpacingTokens(spacing);
  const fontClass = getFontClass(fontFamily);

  const portfolioLinks = [personal.website, personal.linkedin, personal.github].filter(Boolean);

  return (
    <div className={`a4-sheet ${s.pagePad} ${fontClass} text-neutral-900`}>
      {/* Asymmetric Portrait Card */}
      <header className="grid grid-cols-12 gap-4 items-center mb-5 pb-4 border-b border-neutral-200">
        <div className="col-span-8">
          <h1 className="text-[24px] font-black tracking-tight text-neutral-950 leading-none">
            {personal.fullName || 'Your Name'}
          </h1>
          {personal.jobTitle && (
            <p className="text-[12px] font-semibold mt-1" style={{ color: accentColor }}>
              {personal.jobTitle}
            </p>
          )}
          <div className="text-[9.5px] text-neutral-600 mt-2 space-y-0.5">
            {[personal.email, personal.phone, personal.location].filter(Boolean).join(' · ')}
          </div>
          {portfolioLinks.length > 0 && (
            <div className="flex flex-wrap gap-1.5 mt-2">
              {portfolioLinks.map((lnk, i) => (
                <span
                  key={i}
                  className="px-2 py-0.5 rounded-full text-[8.5px] font-semibold"
                  style={{ backgroundColor: hexToRgba(accentColor, 0.1), color: accentColor }}
                >
                  {lnk}
                </span>
              ))}
            </div>
          )}
        </div>
        <div className="col-span-4 flex justify-end">
          <ProfileAvatar
            personal={personal}
            accentColor={accentColor}
            defaultShape="rounded"
            sizeClass="w-24 h-24"
            className="shadow-md border-2"
            style={{ borderColor: accentColor }}
          />
        </div>
      </header>

      <div className={s.sectionGap}>
        {summary?.trim() && (
          <section>
            <PortfolioHeading headingText={s.headingText} accentColor={accentColor}>
              Creative Bio
            </PortfolioHeading>
            <p className={`${s.bodyText} text-neutral-700`}>{summary}</p>
          </section>
        )}

        {hasItems(experience) && (
          <section>
            <PortfolioHeading headingText={s.headingText} accentColor={accentColor}>
              Experience
            </PortfolioHeading>
            <div className={s.itemGap}>
              {experience.map((exp) => (
                <div key={exp.id} className="print-avoid-break">
                  <div className="flex items-baseline justify-between gap-2">
                    <h3 className="text-[11.5px] font-bold text-neutral-950">
                      {exp.role}
                      {exp.company && <span className="font-semibold text-neutral-600"> · {exp.company}</span>}
                    </h3>
                    <span className="text-[9px] text-neutral-500 whitespace-nowrap">
                      {[exp.startDate, exp.current ? 'Present' : exp.endDate].filter(Boolean).join(' – ')}
                    </span>
                  </div>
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
            <PortfolioHeading headingText={s.headingText} accentColor={accentColor}>
              Portfolio Highlights
            </PortfolioHeading>
            <div className="grid grid-cols-2 gap-3">
              {projects.map((proj) => (
                <div
                  key={proj.id}
                  className="print-avoid-break p-2.5 rounded-xl border border-neutral-200 bg-neutral-50/70"
                >
                  <h3 className="text-[10.5px] font-bold text-neutral-900">{proj.name}</h3>
                  {proj.link && (
                    <p className="text-[8.5px] font-medium" style={{ color: accentColor }}>
                      {proj.link}
                    </p>
                  )}
                  {proj.description && <p className="text-[9.5px] text-neutral-700 mt-1">{proj.description}</p>}
                </div>
              ))}
            </div>
          </section>
        )}

        {hasItems(skills) && (
          <section className="print-avoid-break">
            <PortfolioHeading headingText={s.headingText} accentColor={accentColor}>
              Skills & Tools
            </PortfolioHeading>
            <div className="flex flex-wrap gap-1.5">
              {skills.map((skill, idx) => (
                <span
                  key={idx}
                  className="px-2.5 py-0.5 rounded-full text-[9px] font-semibold"
                  style={{ backgroundColor: hexToRgba(accentColor, 0.09), color: accentColor }}
                >
                  {skill}
                </span>
              ))}
            </div>
          </section>
        )}

        {(hasItems(education) || hasItems(certifications) || hasItems(languages) || hasItems(customSection?.items)) && (
          <section className="print-avoid-break">
            <PortfolioHeading headingText={s.headingText} accentColor={accentColor}>
              Education & Credentials
            </PortfolioHeading>
            <div className={`${s.bodyText} text-neutral-700 space-y-1`}>
              {education.map((edu) => (
                <p key={edu.id}>
                  <span className="font-bold text-neutral-900">{edu.degree}</span> — {edu.school}
                </p>
              ))}
              {certifications.map((c) => (
                <p key={c.id}>
                  <span className="font-semibold text-neutral-900">{c.name}</span>
                  {c.year ? ` (${c.year})` : ''}
                </p>
              ))}
              {hasItems(languages) && <p>Languages: {languages.join(', ')}</p>}
              {customSection?.items?.map((item) => (
                <p key={item.id}>
                  <span className="font-semibold text-neutral-900">{item.title}</span>
                  {item.description ? ` — ${item.description}` : ''}
                </p>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
