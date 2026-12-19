import { Camera, Code, Compass, Globe, Mail, MapPin, Music, PenTool, Phone, Plane } from 'lucide-react';
import ProfileAvatar from './ProfileAvatar';
import { getFontClass, getSpacingTokens, hasItems, hexToRgba } from './templateHelpers';

const INTEREST_ICONS = { Camera, PenTool, Plane, Code, Music, Compass };

function getSkillPct(skill, idx, skillRatings = {}) {
  return skillRatings[skill] ?? Math.max(65, 95 - idx * 4);
}

function InterestBadges({ interests = [], accentColor, dark = false }) {
  if (!hasItems(interests)) return null;
  return (
    <div className="flex flex-wrap gap-1.5">
      {interests.map((item, idx) => {
        const name = typeof item === 'string' ? item : item.name;
        const Icon = INTEREST_ICONS[item?.icon] || Compass;
        return (
          <span
            key={`${name}-${idx}`}
            className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[8.5px] font-semibold"
            style={
              dark
                ? { backgroundColor: 'rgba(255,255,255,0.16)', color: '#ffffff' }
                : { backgroundColor: hexToRgba(accentColor, 0.1), color: accentColor }
            }
          >
            <Icon className="w-2.5 h-2.5" />
            <span>{name}</span>
          </span>
        );
      })}
    </div>
  );
}

function LanguageDots({ languages = [], languageRatings = {}, accentColor, dark = false }) {
  if (!hasItems(languages)) return null;
  return (
    <div className="space-y-1">
      {languages.map((lang) => {
        const lvl = languageRatings[lang] ?? 4;
        return (
          <div key={lang} className="flex items-center justify-between gap-2 text-[9px]">
            <span className={dark ? 'text-white/90 font-medium' : 'text-neutral-800 font-medium'}>{lang}</span>
            <span className="flex items-center gap-0.5">
              {[1, 2, 3, 4, 5].map((d) => (
                <span
                  key={d}
                  className="w-2 h-2 rounded-full"
                  style={{
                    backgroundColor:
                      d <= lvl
                        ? dark
                          ? '#ffffff'
                          : accentColor
                        : dark
                        ? 'rgba(255,255,255,0.25)'
                        : hexToRgba(accentColor, 0.2),
                  }}
                />
              ))}
            </span>
          </div>
        );
      })}
    </div>
  );
}

/**
 * 1. Infographic Split Wave (Free)
 * Smooth curved SVG wave header, overlapping circular portrait, icon-badged contact grid, horizontal gradient skill bars.
 */
export function InfographicSplitWave({ resume, accentColor, fontFamily, spacing }) {
  const {
    personal = {},
    summary = '',
    experience = [],
    education = [],
    projects = [],
    skills = [],
    skillRatings = {},
    languages = [],
    languageRatings = {},
    interests = [],
  } = resume || {};
  const s = getSpacingTokens(spacing);
  const fontClass = getFontClass(fontFamily);

  return (
    <div className={`a4-sheet ${fontClass} text-neutral-900 bg-white flex flex-col`}>
      {/* Curved SVG Wave Header */}
      <div className="relative text-white px-[14mm] pt-[10mm] pb-[14mm] shrink-0" style={{ backgroundColor: accentColor }}>
        <div className="relative z-10 flex items-center justify-between gap-4">
          <div>
            <h1 className="text-[25px] font-extrabold tracking-tight text-white leading-tight">
              {personal.fullName || 'Your Name'}
            </h1>
            {personal.jobTitle && (
              <p className="text-[11.5px] font-semibold text-white/90 mt-0.5">{personal.jobTitle}</p>
            )}
          </div>
          <ProfileAvatar
            personal={personal}
            accentColor="#ffffff"
            defaultShape="circle"
            sizeClass="w-20 h-20"
            className="ring-4 ring-white shadow-lg bg-white/20 text-white translate-y-4"
            style={{ backgroundColor: 'rgba(255,255,255,0.2)', color: '#ffffff' }}
          />
        </div>

        <svg
          viewBox="0 0 1440 120"
          preserveAspectRatio="none"
          className="absolute bottom-0 left-0 w-full h-8 pointer-events-none"
          aria-hidden="true"
        >
          <path
            d="M0,48 C320,120 1080,-10 1440,64 L1440,120 L0,120 Z"
            fill="#ffffff"
          />
        </svg>
      </div>

      <div className="px-[14mm] pt-2 pb-[10mm] space-y-4 flex-1">
        {/* Icon-Badged Contact Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[8.5px]">
          {personal.email && (
            <div className="flex items-center gap-1.5 p-1.5 rounded-lg bg-neutral-50 border border-neutral-200/80">
              <Mail className="w-3 h-3 shrink-0" style={{ color: accentColor }} />
              <span className="truncate font-medium">{personal.email}</span>
            </div>
          )}
          {personal.phone && (
            <div className="flex items-center gap-1.5 p-1.5 rounded-lg bg-neutral-50 border border-neutral-200/80">
              <Phone className="w-3 h-3 shrink-0" style={{ color: accentColor }} />
              <span className="truncate font-medium">{personal.phone}</span>
            </div>
          )}
          {personal.location && (
            <div className="flex items-center gap-1.5 p-1.5 rounded-lg bg-neutral-50 border border-neutral-200/80">
              <MapPin className="w-3 h-3 shrink-0" style={{ color: accentColor }} />
              <span className="truncate font-medium">{personal.location}</span>
            </div>
          )}
          {personal.website && (
            <div className="flex items-center gap-1.5 p-1.5 rounded-lg bg-neutral-50 border border-neutral-200/80">
              <Globe className="w-3 h-3 shrink-0" style={{ color: accentColor }} />
              <span className="truncate font-medium">{personal.website}</span>
            </div>
          )}
        </div>

        {summary && <p className={`${s.bodyText} text-neutral-700 leading-relaxed`}>{summary}</p>}

        <div className="grid grid-cols-12 gap-5">
          {/* Main Left 7 cols */}
          <div className="col-span-7 space-y-4">
            {hasItems(experience) && (
              <section>
                <h2 className="text-[10.5px] font-extrabold uppercase tracking-[0.14em] mb-2" style={{ color: accentColor }}>
                  Experience
                </h2>
                <div className="space-y-2.5">
                  {experience.map((exp) => (
                    <div key={exp.id} className="border-l-2 pl-2.5" style={{ borderColor: hexToRgba(accentColor, 0.35) }}>
                      <div className="flex items-baseline justify-between gap-2">
                        <span className="text-[10.5px] font-bold text-neutral-950">{exp.role}</span>
                        <span className="text-[8.5px] text-neutral-500">
                          {exp.startDate} – {exp.current ? 'Present' : exp.endDate}
                        </span>
                      </div>
                      <div className="text-[9.5px] font-semibold text-neutral-600">{exp.company}</div>
                      {hasItems(exp.bullets) && (
                        <ul className="mt-1 space-y-0.5 text-[9px] text-neutral-700 list-disc pl-3.5">
                          {exp.bullets.filter(Boolean).map((b, i) => (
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
                <h2 className="text-[10.5px] font-extrabold uppercase tracking-[0.14em] mb-2" style={{ color: accentColor }}>
                  Projects
                </h2>
                <div className="space-y-2">
                  {projects.map((proj) => (
                    <div key={proj.id}>
                      <div className="text-[10px] font-bold text-neutral-950">{proj.name}</div>
                      {proj.description && <p className="text-[9px] text-neutral-600">{proj.description}</p>}
                    </div>
                  ))}
                </div>
              </section>
            )}
          </div>

          {/* Right Infographic 5 cols */}
          <aside className="col-span-5 space-y-4">
            {hasItems(skills) && (
              <section>
                <h2 className="text-[10.5px] font-extrabold uppercase tracking-[0.14em] mb-2" style={{ color: accentColor }}>
                  Skill Proficiency
                </h2>
                <div className="space-y-1.5">
                  {skills.slice(0, 7).map((sk, idx) => {
                    const pct = getSkillPct(sk, idx, skillRatings);
                    return (
                      <div key={sk}>
                        <div className="flex justify-between text-[8.5px] font-semibold text-neutral-800 mb-0.5">
                          <span>{sk}</span>
                          <span style={{ color: accentColor }}>{pct}%</span>
                        </div>
                        <div className="w-full h-1.5 rounded-full bg-neutral-100 overflow-hidden">
                          <div
                            className="h-full rounded-full"
                            style={{
                              width: `${pct}%`,
                              background: `linear-gradient(90deg, ${accentColor}, ${hexToRgba(accentColor, 0.55)})`,
                            }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>
            )}

            {hasItems(education) && (
              <section>
                <h2 className="text-[10.5px] font-extrabold uppercase tracking-[0.14em] mb-1.5" style={{ color: accentColor }}>
                  Education
                </h2>
                <div className="space-y-1.5">
                  {education.map((edu) => (
                    <div key={edu.id}>
                      <div className="text-[9.5px] font-bold text-neutral-950">{edu.degree}</div>
                      <div className="text-[8.5px] text-neutral-600">{edu.school}</div>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {hasItems(languages) && (
              <section>
                <h2 className="text-[10.5px] font-extrabold uppercase tracking-[0.14em] mb-1.5" style={{ color: accentColor }}>
                  Languages
                </h2>
                <LanguageDots languages={languages} languageRatings={languageRatings} accentColor={accentColor} />
              </section>
            )}

            {hasItems(interests) && (
              <section>
                <h2 className="text-[10.5px] font-extrabold uppercase tracking-[0.14em] mb-1.5" style={{ color: accentColor }}>
                  Interests
                </h2>
                <InterestBadges interests={interests} accentColor={accentColor} />
              </section>
            )}
          </aside>
        </div>
      </div>
    </div>
  );
}

/**
 * 2. Metro Tile Grid (Free)
 * Structured multi-box tile layout dividing Summary, Experience, Education, Skills, and Projects into soft-tinted modular cards.
 */
export function MetroTileGrid({ resume, accentColor, fontFamily, spacing }) {
  const {
    personal = {},
    summary = '',
    experience = [],
    education = [],
    projects = [],
    skills = [],
    skillRatings = {},
    interests = [],
  } = resume || {};
  const s = getSpacingTokens(spacing);
  const fontClass = getFontClass(fontFamily);

  return (
    <div className={`a4-sheet ${fontClass} ${s.pagePad} text-neutral-900 bg-neutral-100/80 space-y-3`}>
      {/* Top Tile Header */}
      <div className="grid grid-cols-12 gap-3">
        <div className="col-span-8 p-4 rounded-2xl text-white" style={{ backgroundColor: accentColor }}>
          <h1 className="text-[22px] font-extrabold tracking-tight leading-tight">
            {personal.fullName || 'Your Name'}
          </h1>
          {personal.jobTitle && <p className="text-[11px] font-semibold text-white/90 mt-0.5">{personal.jobTitle}</p>}
          {summary && <p className="text-[9.5px] text-white/90 mt-2 leading-relaxed">{summary}</p>}
        </div>
        <div className="col-span-4 p-3.5 rounded-2xl bg-white border border-neutral-200/80 flex flex-col justify-center space-y-1 text-[8.5px] text-neutral-700">
          {personal.email && <div className="font-bold text-neutral-950 truncate">{personal.email}</div>}
          {personal.phone && <div>{personal.phone}</div>}
          {personal.location && <div>{personal.location}</div>}
          {personal.website && <div style={{ color: accentColor }} className="font-bold truncate">{personal.website}</div>}
          {personal.linkedin && <div className="truncate">{personal.linkedin}</div>}
        </div>
      </div>

      {/* Middle Tiles: Experience + Skills */}
      <div className="grid grid-cols-12 gap-3">
        <div className="col-span-7 p-4 rounded-2xl bg-white border border-neutral-200/80">
          <h2 className="text-[10px] font-extrabold uppercase tracking-[0.14em] mb-2.5" style={{ color: accentColor }}>
            Experience
          </h2>
          <div className="space-y-2.5">
            {experience.map((exp) => (
              <div key={exp.id} className="p-2.5 rounded-xl" style={{ backgroundColor: hexToRgba(accentColor, 0.05) }}>
                <div className="flex items-baseline justify-between gap-2">
                  <span className="text-[10.5px] font-bold text-neutral-950">{exp.role}</span>
                  <span className="text-[8px] font-mono text-neutral-500">
                    {exp.startDate} – {exp.current ? 'Present' : exp.endDate}
                  </span>
                </div>
                <div className="text-[9px] font-semibold text-neutral-600">{exp.company}</div>
                {hasItems(exp.bullets) && (
                  <ul className="mt-1 space-y-0.5 text-[9px] text-neutral-700 list-disc pl-3.5">
                    {exp.bullets.filter(Boolean).map((b, i) => (
                      <li key={i}>{b}</li>
                    ))}
                  </ul>
                )}
              </div>
            ))}
          </div>
        </div>

        <div className="col-span-5 space-y-3">
          {hasItems(skills) && (
            <div className="p-3.5 rounded-2xl bg-white border border-neutral-200/80">
              <h2 className="text-[10px] font-extrabold uppercase tracking-[0.14em] mb-2" style={{ color: accentColor }}>
                Skills Matrix
              </h2>
              <div className="space-y-1.5">
                {skills.slice(0, 7).map((sk, idx) => {
                  const pct = getSkillPct(sk, idx, skillRatings);
                  return (
                    <div key={sk}>
                      <div className="flex justify-between text-[8.5px] font-semibold mb-0.5">
                        <span>{sk}</span>
                        <span className="text-neutral-500">{pct}%</span>
                      </div>
                      <div className="h-1.5 rounded-full bg-neutral-100 overflow-hidden">
                        <div className="h-full rounded-full" style={{ width: `${pct}%`, backgroundColor: accentColor }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {hasItems(education) && (
            <div className="p-3.5 rounded-2xl bg-white border border-neutral-200/80">
              <h2 className="text-[10px] font-extrabold uppercase tracking-[0.14em] mb-1.5" style={{ color: accentColor }}>
                Education
              </h2>
              <div className="space-y-1.5">
                {education.map((edu) => (
                  <div key={edu.id}>
                    <div className="text-[9.5px] font-bold text-neutral-950">{edu.degree}</div>
                    <div className="text-[8.5px] text-neutral-600">{edu.school}</div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Bottom Tiles: Projects + Interests */}
      <div className="grid grid-cols-12 gap-3">
        {hasItems(projects) && (
          <div className="col-span-8 p-3.5 rounded-2xl bg-white border border-neutral-200/80">
            <h2 className="text-[10px] font-extrabold uppercase tracking-[0.14em] mb-2" style={{ color: accentColor }}>
              Featured Projects
            </h2>
            <div className="grid grid-cols-2 gap-2.5">
              {projects.map((proj) => (
                <div key={proj.id} className="p-2 rounded-xl bg-neutral-50 border border-neutral-200/70">
                  <div className="text-[10px] font-bold text-neutral-950">{proj.name}</div>
                  {proj.description && <p className="text-[8.5px] text-neutral-600 mt-0.5">{proj.description}</p>}
                </div>
              ))}
            </div>
          </div>
        )}

        {hasItems(interests) && (
          <div className="col-span-4 p-3.5 rounded-2xl bg-white border border-neutral-200/80">
            <h2 className="text-[10px] font-extrabold uppercase tracking-[0.14em] mb-2" style={{ color: accentColor }}>
              Interests
            </h2>
            <InterestBadges interests={interests} accentColor={accentColor} />
          </div>
        )}
      </div>
    </div>
  );
}

/**
 * 3. Vertical Ribbon Left (Free)
 * Full-height colored vertical strip on left with rounded-square portrait, rotated vertical labels, icon badges.
 */
export function VerticalRibbonLeft({ resume, accentColor, fontFamily, spacing }) {
  const {
    personal = {},
    summary = '',
    experience = [],
    education = [],
    projects = [],
    skills = [],
    languages = [],
    languageRatings = {},
    interests = [],
  } = resume || {};
  const s = getSpacingTokens(spacing);
  const fontClass = getFontClass(fontFamily);

  return (
    <div className={`a4-sheet ${fontClass} text-neutral-900 bg-white flex`}>
      {/* Full-Height Colored Ribbon */}
      <aside
        className="w-[29%] shrink-0 px-5 py-[11mm] text-white flex flex-col justify-between"
        style={{ backgroundColor: accentColor }}
      >
        <div className="space-y-4">
          <div className="flex flex-col items-center text-center">
            <ProfileAvatar
              personal={personal}
              accentColor="#ffffff"
              defaultShape="rounded"
              sizeClass="w-22 h-22"
              className="ring-3 ring-white/40 mb-3 bg-white/15 text-white"
              style={{ backgroundColor: 'rgba(255,255,255,0.18)', color: '#ffffff' }}
            />
            <span className="text-[8px] font-bold uppercase tracking-[0.26em] text-white/75">
              PORTFOLIO CV
            </span>
          </div>

          <div className="space-y-1 text-[8.5px] text-white/90 border-t border-white/20 pt-3">
            {personal.email && <div className="break-all">{personal.email}</div>}
            {personal.phone && <div>{personal.phone}</div>}
            {personal.location && <div>{personal.location}</div>}
            {personal.website && <div className="font-bold text-white">{personal.website}</div>}
          </div>

          {hasItems(skills) && (
            <div className="border-t border-white/20 pt-3">
              <div className="text-[8.5px] font-bold uppercase tracking-[0.18em] text-white/75 mb-1.5">Skills</div>
              <div className="flex flex-wrap gap-1">
                {skills.map((sk) => (
                  <span key={sk} className="px-1.5 py-0.5 rounded bg-white/15 text-[8px] font-semibold">
                    {sk}
                  </span>
                ))}
              </div>
            </div>
          )}

          {hasItems(languages) && (
            <div className="border-t border-white/20 pt-3">
              <div className="text-[8.5px] font-bold uppercase tracking-[0.18em] text-white/75 mb-1.5">Languages</div>
              <LanguageDots languages={languages} languageRatings={languageRatings} accentColor={accentColor} dark />
            </div>
          )}
        </div>

        {hasItems(interests) && (
          <div className="border-t border-white/20 pt-3">
            <div className="text-[8.5px] font-bold uppercase tracking-[0.18em] text-white/75 mb-1.5">Interests</div>
            <InterestBadges interests={interests} accentColor={accentColor} dark />
          </div>
        )}
      </aside>

      {/* Thin Rotated Label Strip */}
      <div
        className="w-7 shrink-0 border-r border-neutral-200 flex flex-col items-center justify-around py-10 select-none"
        style={{ backgroundColor: hexToRgba(accentColor, 0.05) }}
      >
        <span className="-rotate-90 text-[8px] font-extrabold uppercase tracking-[0.28em] whitespace-nowrap" style={{ color: accentColor }}>
          PROFILE
        </span>
        <span className="-rotate-90 text-[8px] font-extrabold uppercase tracking-[0.28em] whitespace-nowrap" style={{ color: accentColor }}>
          EXPERIENCE
        </span>
        <span className="-rotate-90 text-[8px] font-extrabold uppercase tracking-[0.28em] whitespace-nowrap" style={{ color: accentColor }}>
          EDUCATION
        </span>
      </div>

      {/* Main Content */}
      <main className="flex-1 px-[9mm] py-[11mm] space-y-4">
        <header className="pb-3 border-b border-neutral-200">
          <h1 className="text-[24px] font-extrabold tracking-tight text-neutral-950 leading-tight">
            {personal.fullName || 'Your Name'}
          </h1>
          {personal.jobTitle && (
            <p className="text-[11.5px] font-semibold mt-0.5" style={{ color: accentColor }}>
              {personal.jobTitle}
            </p>
          )}
          {summary && <p className={`${s.bodyText} text-neutral-600 mt-2 leading-relaxed`}>{summary}</p>}
        </header>

        {hasItems(experience) && (
          <section>
            <h2 className="text-[10px] font-extrabold uppercase tracking-[0.16em] mb-2" style={{ color: accentColor }}>
              Experience
            </h2>
            <div className="space-y-3">
              {experience.map((exp) => (
                <div key={exp.id}>
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="text-[11px] font-bold text-neutral-950">{exp.role}</span>
                    <span className="text-[8.5px] text-neutral-500">
                      {exp.startDate} – {exp.current ? 'Present' : exp.endDate}
                    </span>
                  </div>
                  <div className="text-[9.5px] font-semibold text-neutral-600">{exp.company}</div>
                  {hasItems(exp.bullets) && (
                    <ul className="mt-1 space-y-0.5 text-[9px] text-neutral-700 list-disc pl-3.5">
                      {exp.bullets.filter(Boolean).map((b, i) => (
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
            <h2 className="text-[10px] font-extrabold uppercase tracking-[0.16em] mb-2" style={{ color: accentColor }}>
              Projects
            </h2>
            <div className="space-y-2">
              {projects.map((proj) => (
                <div key={proj.id}>
                  <div className="text-[10px] font-bold text-neutral-950">{proj.name}</div>
                  {proj.description && <p className="text-[9px] text-neutral-600">{proj.description}</p>}
                </div>
              ))}
            </div>
          </section>
        )}

        {hasItems(education) && (
          <section>
            <h2 className="text-[10px] font-extrabold uppercase tracking-[0.16em] mb-1.5" style={{ color: accentColor }}>
              Education
            </h2>
            <div className="space-y-1.5">
              {education.map((edu) => (
                <div key={edu.id}>
                  <div className="text-[10px] font-bold text-neutral-950">{edu.degree}</div>
                  <div className="text-[9px] text-neutral-600">{edu.school}</div>
                </div>
              ))}
            </div>
          </section>
        )}
      </main>
    </div>
  );
}

/**
 * 4. Dual-Tone Split Canvas (Free)
 * 40/60 two-tone vertical split background with centered overlapping circular photo at top, dotted timeline connectors, pill tags.
 */
export function DualToneSplitCanvas({ resume, accentColor, fontFamily, spacing }) {
  const {
    personal = {},
    summary = '',
    experience = [],
    education = [],
    projects = [],
    skills = [],
    languages = [],
    languageRatings = {},
    interests = [],
  } = resume || {};
  const s = getSpacingTokens(spacing);
  const fontClass = getFontClass(fontFamily);

  return (
    <div className={`a4-sheet ${fontClass} text-neutral-900 flex relative`}>
      {/* Left 40% Soft Tinted Canvas */}
      <aside
        className="w-[40%] shrink-0 px-[8mm] py-[12mm] space-y-4 border-r border-neutral-200/70"
        style={{ backgroundColor: hexToRgba(accentColor, 0.08) }}
      >
        <div className="flex flex-col items-center text-center">
          <ProfileAvatar
            personal={personal}
            accentColor={accentColor}
            defaultShape="circle"
            sizeClass="w-22 h-22"
            className="ring-4 ring-white shadow-md mb-3"
          />
          <h1 className="text-[19px] font-extrabold text-neutral-950 leading-tight">
            {personal.fullName || 'Your Name'}
          </h1>
          {personal.jobTitle && (
            <p className="text-[10px] font-bold uppercase tracking-wider mt-1" style={{ color: accentColor }}>
              {personal.jobTitle}
            </p>
          )}
        </div>

        <div className="text-[8.5px] text-neutral-700 space-y-1 pt-2 border-t border-neutral-300/60">
          {personal.email && <div className="font-semibold">{personal.email}</div>}
          {personal.phone && <div>{personal.phone}</div>}
          {personal.location && <div>{personal.location}</div>}
          {personal.website && <div style={{ color: accentColor }} className="font-bold">{personal.website}</div>}
        </div>

        {hasItems(skills) && (
          <section className="pt-2 border-t border-neutral-300/60">
            <h2 className="text-[9.5px] font-extrabold uppercase tracking-[0.14em] mb-2" style={{ color: accentColor }}>
              Tools &amp; Skills
            </h2>
            <div className="flex flex-wrap gap-1">
              {skills.map((sk) => (
                <span key={sk} className="px-2 py-0.5 rounded-full bg-white border border-neutral-200 text-[8.5px] font-semibold">
                  {sk}
                </span>
              ))}
            </div>
          </section>
        )}

        {hasItems(languages) && (
          <section className="pt-2 border-t border-neutral-300/60">
            <h2 className="text-[9.5px] font-extrabold uppercase tracking-[0.14em] mb-1.5" style={{ color: accentColor }}>
              Languages
            </h2>
            <LanguageDots languages={languages} languageRatings={languageRatings} accentColor={accentColor} />
          </section>
        )}

        {hasItems(interests) && (
          <section className="pt-2 border-t border-neutral-300/60">
            <h2 className="text-[9.5px] font-extrabold uppercase tracking-[0.14em] mb-1.5" style={{ color: accentColor }}>
              Interests
            </h2>
            <InterestBadges interests={interests} accentColor={accentColor} />
          </section>
        )}
      </aside>

      {/* Right 60% Crisp White Canvas with Dotted Timeline */}
      <main className="w-[60%] px-[9mm] py-[12mm] bg-white space-y-4">
        {summary && (
          <section>
            <h2 className="text-[10px] font-extrabold uppercase tracking-[0.14em] mb-1" style={{ color: accentColor }}>
              About Me
            </h2>
            <p className={`${s.bodyText} text-neutral-700 leading-relaxed`}>{summary}</p>
          </section>
        )}

        {hasItems(experience) && (
          <section>
            <h2 className="text-[10px] font-extrabold uppercase tracking-[0.14em] mb-2" style={{ color: accentColor }}>
              Career Timeline
            </h2>
            <div className="border-l-2 border-dotted pl-3.5 ml-1 space-y-3" style={{ borderColor: accentColor }}>
              {experience.map((exp) => (
                <div key={exp.id} className="relative">
                  <span
                    className="absolute -left-[19px] top-1.5 w-2 h-2 rounded-full"
                    style={{ backgroundColor: accentColor }}
                  />
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="text-[10.5px] font-bold text-neutral-950">{exp.role}</span>
                    <span className="text-[8px] font-mono text-neutral-500">
                      {exp.startDate} – {exp.current ? 'Present' : exp.endDate}
                    </span>
                  </div>
                  <div className="text-[9px] font-semibold text-neutral-600">{exp.company}</div>
                  {hasItems(exp.bullets) && (
                    <ul className="mt-1 space-y-0.5 text-[9px] text-neutral-700 list-disc pl-3.5">
                      {exp.bullets.filter(Boolean).map((b, i) => (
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
            <h2 className="text-[10px] font-extrabold uppercase tracking-[0.14em] mb-1.5" style={{ color: accentColor }}>
              Education
            </h2>
            <div className="space-y-1.5">
              {education.map((edu) => (
                <div key={edu.id}>
                  <div className="text-[9.5px] font-bold text-neutral-950">{edu.degree}</div>
                  <div className="text-[8.5px] text-neutral-600">{edu.school}</div>
                </div>
              ))}
            </div>
          </section>
        )}

        {hasItems(projects) && (
          <section>
            <h2 className="text-[10px] font-extrabold uppercase tracking-[0.14em] mb-1.5" style={{ color: accentColor }}>
              Key Projects
            </h2>
            <div className="space-y-1.5">
              {projects.map((proj) => (
                <div key={proj.id}>
                  <div className="text-[9.5px] font-bold text-neutral-950">{proj.name}</div>
                  {proj.description && <p className="text-[8.5px] text-neutral-600">{proj.description}</p>}
                </div>
              ))}
            </div>
          </section>
        )}
      </main>
    </div>
  );
}

/**
 * 5. Creative Bubble & Pill (Free)
 * Agency-style layout: bold color-blocked top banner, floating soft-shadow section cards, multi-size tag cloud for skills.
 */
export function CreativeBubblePill({ resume, accentColor, fontFamily, spacing }) {
  const {
    personal = {},
    summary = '',
    experience = [],
    education = [],
    projects = [],
    skills = [],
    interests = [],
  } = resume || {};
  const s = getSpacingTokens(spacing);
  const fontClass = getFontClass(fontFamily);

  return (
    <div className={`a4-sheet ${fontClass} text-neutral-900 bg-neutral-50 flex flex-col`}>
      {/* Bold Color-Blocked Banner */}
      <header className="px-[14mm] py-[9mm] text-white shrink-0" style={{ backgroundColor: accentColor }}>
        <div className="flex items-center justify-between gap-4">
          <div>
            <h1 className="text-[25px] font-black tracking-tight leading-none">
              {personal.fullName || 'Your Name'}
            </h1>
            {personal.jobTitle && (
              <p className="text-[11.5px] font-semibold text-white/90 mt-1">{personal.jobTitle}</p>
            )}
          </div>
          <div className="text-right text-[8.5px] text-white/90 space-y-0.5">
            {personal.email && <div>{personal.email}</div>}
            {personal.phone && <div>{personal.phone}</div>}
            {personal.location && <div>{personal.location}</div>}
            {personal.website && <div className="font-bold text-white">{personal.website}</div>}
          </div>
        </div>
      </header>

      <div className="px-[12mm] py-[8mm] space-y-3 flex-1">
        {summary && (
          <div className="p-3.5 rounded-2xl bg-white shadow-sm border border-neutral-200/70">
            <p className={`${s.bodyText} text-neutral-700 leading-relaxed`}>{summary}</p>
          </div>
        )}

        {/* Multi-Size Skill Tag Cloud */}
        {hasItems(skills) && (
          <div className="p-3.5 rounded-2xl bg-white shadow-sm border border-neutral-200/70">
            <h2 className="text-[9.5px] font-extrabold uppercase tracking-[0.14em] mb-2" style={{ color: accentColor }}>
              Skill Bubble Cloud
            </h2>
            <div className="flex flex-wrap items-center gap-1.5">
              {skills.map((sk, idx) => {
                const big = idx < 3;
                const med = idx >= 3 && idx < 7;
                return (
                  <span
                    key={sk}
                    className={`rounded-full font-bold ${
                      big ? 'px-3 py-1 text-[10px] text-white' : med ? 'px-2.5 py-0.5 text-[9px]' : 'px-2 py-0.5 text-[8px]'
                    }`}
                    style={
                      big
                        ? { backgroundColor: accentColor }
                        : { backgroundColor: hexToRgba(accentColor, 0.12), color: accentColor }
                    }
                  >
                    {sk}
                  </span>
                );
              })}
            </div>
          </div>
        )}

        <div className="grid grid-cols-12 gap-3">
          <div className="col-span-7 p-3.5 rounded-2xl bg-white shadow-sm border border-neutral-200/70 space-y-2.5">
            <h2 className="text-[9.5px] font-extrabold uppercase tracking-[0.14em]" style={{ color: accentColor }}>
              Experience
            </h2>
            {experience.map((exp) => (
              <div key={exp.id}>
                <div className="flex items-baseline justify-between gap-2">
                  <span className="text-[10.5px] font-bold text-neutral-950">{exp.role}</span>
                  <span className="text-[8px] text-neutral-500">
                    {exp.startDate} – {exp.current ? 'Present' : exp.endDate}
                  </span>
                </div>
                <div className="text-[9px] font-semibold text-neutral-600">{exp.company}</div>
                {hasItems(exp.bullets) && (
                  <ul className="mt-1 space-y-0.5 text-[8.5px] text-neutral-700 list-disc pl-3.5">
                    {exp.bullets.filter(Boolean).map((b, i) => (
                      <li key={i}>{b}</li>
                    ))}
                  </ul>
                )}
              </div>
            ))}
          </div>

          <div className="col-span-5 space-y-3">
            {hasItems(projects) && (
              <div className="p-3.5 rounded-2xl bg-white shadow-sm border border-neutral-200/70 space-y-2">
                <h2 className="text-[9.5px] font-extrabold uppercase tracking-[0.14em]" style={{ color: accentColor }}>
                  Projects
                </h2>
                {projects.map((proj) => (
                  <div key={proj.id}>
                    <div className="text-[9.5px] font-bold text-neutral-950">{proj.name}</div>
                    {proj.description && <p className="text-[8.5px] text-neutral-600">{proj.description}</p>}
                  </div>
                ))}
              </div>
            )}

            {hasItems(education) && (
              <div className="p-3.5 rounded-2xl bg-white shadow-sm border border-neutral-200/70 space-y-1.5">
                <h2 className="text-[9.5px] font-extrabold uppercase tracking-[0.14em]" style={{ color: accentColor }}>
                  Education
                </h2>
                {education.map((edu) => (
                  <div key={edu.id}>
                    <div className="text-[9.5px] font-bold text-neutral-950">{edu.degree}</div>
                    <div className="text-[8.5px] text-neutral-600">{edu.school}</div>
                  </div>
                ))}
              </div>
            )}

            {hasItems(interests) && (
              <div className="p-3.5 rounded-2xl bg-white shadow-sm border border-neutral-200/70">
                <h2 className="text-[9.5px] font-extrabold uppercase tracking-[0.14em] mb-1.5" style={{ color: accentColor }}>
                  Interests
                </h2>
                <InterestBadges interests={interests} accentColor={accentColor} />
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
