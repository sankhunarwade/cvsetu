import { Camera, Code, Compass, Music, PenTool, Plane } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import ProfileAvatar from './ProfileAvatar';
import { getFontClass, getSpacingTokens, hasItems, hexToRgba } from './templateHelpers';

const INTEREST_ICONS = { Camera, PenTool, Plane, Code, Music, Compass };

function getSkillPct(skill, idx, skillRatings = {}) {
  return skillRatings[skill] ?? Math.max(68, 96 - idx * 4);
}

function getPortfolioUrl(personal = {}) {
  const raw = personal.website || personal.behance || personal.dribbble || personal.figma || '';
  if (!raw) return '';
  return raw.startsWith('http') ? raw : `https://${raw}`;
}

function RadialDonut({ label, pct, accentColor, dark = false }) {
  const r = 15;
  const circ = 2 * Math.PI * r;
  const offset = circ - (pct / 100) * circ;
  return (
    <div className="flex flex-col items-center text-center gap-1">
      <div className="relative w-11 h-11 flex items-center justify-center">
        <svg className="w-11 h-11 -rotate-90" viewBox="0 0 38 38">
          <circle
            cx="19"
            cy="19"
            r={r}
            fill="none"
            stroke={dark ? 'rgba(255,255,255,0.12)' : 'rgba(0,0,0,0.08)'}
            strokeWidth="3.5"
          />
          <circle
            cx="19"
            cy="19"
            r={r}
            fill="none"
            stroke={accentColor}
            strokeWidth="3.5"
            strokeDasharray={circ}
            strokeDashoffset={offset}
            strokeLinecap="round"
          />
        </svg>
        <span className={`absolute text-[8px] font-bold ${dark ? 'text-white' : 'text-neutral-900'}`}>{pct}%</span>
      </div>
      <span className={`text-[8px] font-semibold leading-tight max-w-[60px] truncate ${dark ? 'text-neutral-300' : 'text-neutral-700'}`}>
        {label}
      </span>
    </div>
  );
}

/**
 * 6. Midnight Neon Dark CV (PRO • ₹30)
 * Full-bleed dark obsidian A4 sheet (#111113), white/silver typography, glowing SVG radial donut skill rings, dark elevated cards.
 */
export function MidnightNeonDark({ resume, accentColor, fontFamily, spacing }) {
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
    <div className={`a4-sheet ${fontClass} ${s.pagePad} bg-[#111113] text-neutral-100 space-y-4`}>
      <header className="pb-4 border-b border-white/10 flex items-start justify-between gap-4">
        <div>
          <span
            className="inline-block px-2 py-0.5 rounded-full text-[8px] font-bold uppercase tracking-widest mb-1.5"
            style={{ backgroundColor: hexToRgba(accentColor, 0.2), color: accentColor, border: `1px solid ${hexToRgba(accentColor, 0.45)}` }}
          >
            {personal.jobTitle || 'Creative Technologist'}
          </span>
          <h1 className="text-[26px] font-extrabold tracking-tight text-white leading-none">
            {personal.fullName || 'Your Name'}
          </h1>
          <div className="mt-2 flex flex-wrap gap-x-3 gap-y-0.5 text-[8.5px] text-neutral-400">
            {personal.email && <span>{personal.email}</span>}
            {personal.phone && <span>{personal.phone}</span>}
            {personal.location && <span>{personal.location}</span>}
            {personal.website && <span className="text-white font-semibold">{personal.website}</span>}
          </div>
        </div>
        {summary && <p className="max-w-[260px] text-[9px] text-neutral-300 leading-relaxed text-right">{summary}</p>}
      </header>

      {/* Glowing Radial Donut Skill Rings */}
      {hasItems(skills) && (
        <section className="p-3.5 rounded-2xl bg-[#18181b] border border-white/10">
          <h2 className="text-[9.5px] font-extrabold uppercase tracking-[0.16em] mb-2.5" style={{ color: accentColor }}>
            Core Proficiency Rings
          </h2>
          <div className="grid grid-cols-6 gap-2">
            {skills.slice(0, 6).map((sk, idx) => (
              <RadialDonut
                key={sk}
                label={sk}
                pct={getSkillPct(sk, idx, skillRatings)}
                accentColor={accentColor}
                dark
              />
            ))}
          </div>
        </section>
      )}

      <div className="grid grid-cols-12 gap-4">
        <div className="col-span-7 space-y-2.5">
          <h2 className="text-[9.5px] font-extrabold uppercase tracking-[0.16em]" style={{ color: accentColor }}>
            Experience
          </h2>
          {experience.map((exp) => (
            <div key={exp.id} className="p-3 rounded-xl bg-[#18181b] border border-white/10">
              <div className="flex items-baseline justify-between gap-2">
                <span className="text-[10.5px] font-bold text-white">{exp.role}</span>
                <span className="text-[8px] font-mono text-neutral-400">
                  {exp.startDate} – {exp.current ? 'Present' : exp.endDate}
                </span>
              </div>
              <div className="text-[9px] font-semibold" style={{ color: accentColor }}>
                {exp.company}
              </div>
              {hasItems(exp.bullets) && (
                <ul className="mt-1 space-y-0.5 text-[9px] text-neutral-300 list-disc pl-3.5">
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
            <div className="p-3 rounded-xl bg-[#18181b] border border-white/10 space-y-2">
              <h2 className="text-[9.5px] font-extrabold uppercase tracking-[0.16em]" style={{ color: accentColor }}>
                Featured Projects
              </h2>
              {projects.map((proj) => (
                <div key={proj.id}>
                  <div className="text-[9.5px] font-bold text-white">{proj.name}</div>
                  {proj.description && <p className="text-[8.5px] text-neutral-400">{proj.description}</p>}
                </div>
              ))}
            </div>
          )}

          {hasItems(education) && (
            <div className="p-3 rounded-xl bg-[#18181b] border border-white/10 space-y-1.5">
              <h2 className="text-[9.5px] font-extrabold uppercase tracking-[0.16em]" style={{ color: accentColor }}>
                Education
              </h2>
              {education.map((edu) => (
                <div key={edu.id}>
                  <div className="text-[9.5px] font-bold text-white">{edu.degree}</div>
                  <div className="text-[8.5px] text-neutral-400">{edu.school}</div>
                </div>
              ))}
            </div>
          )}

          {hasItems(interests) && (
            <div className="p-3 rounded-xl bg-[#18181b] border border-white/10">
              <h2 className="text-[9.5px] font-extrabold uppercase tracking-[0.16em] mb-1.5" style={{ color: accentColor }}>
                Interests
              </h2>
              <div className="flex flex-wrap gap-1.5">
                {interests.map((item, idx) => {
                  const Icon = INTEREST_ICONS[item?.icon] || Compass;
                  return (
                    <span
                      key={idx}
                      className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[8px] font-semibold bg-white/10 text-neutral-200"
                    >
                      <Icon className="w-2.5 h-2.5" style={{ color: accentColor }} />
                      <span>{typeof item === 'string' ? item : item.name}</span>
                    </span>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

/**
 * 7. 3D Isometric Card Stack (PRO • ₹30)
 * Crisp white floating panels with offset drop shadows over warm-gray canvas, plus 5-dot visual rating scales.
 */
export function IsometricCardStack({ resume, accentColor, fontFamily, spacing }) {
  const {
    personal = {},
    summary = '',
    experience = [],
    education = [],
    projects = [],
    skills = [],
    skillRatings = {},
  } = resume || {};
  const s = getSpacingTokens(spacing);
  const fontClass = getFontClass(fontFamily);

  return (
    <div className={`a4-sheet ${fontClass} ${s.pagePad} text-neutral-900 bg-[#f3f1ed] space-y-3.5`}>
      {/* Floating Header Panel */}
      <header
        className="p-4 rounded-xl bg-white border-2 border-neutral-900 flex items-center justify-between gap-4"
        style={{ boxShadow: `5px 5px 0px ${accentColor}` }}
      >
        <div>
          <h1 className="text-[23px] font-black tracking-tight text-neutral-950 leading-none">
            {personal.fullName || 'Your Name'}
          </h1>
          {personal.jobTitle && (
            <p className="text-[11px] font-bold mt-1" style={{ color: accentColor }}>
              {personal.jobTitle}
            </p>
          )}
          <div className="mt-1.5 flex flex-wrap gap-x-3 text-[8.5px] text-neutral-600 font-medium">
            {personal.email && <span>{personal.email}</span>}
            {personal.phone && <span>{personal.phone}</span>}
            {personal.location && <span>{personal.location}</span>}
            {personal.website && <span className="font-bold text-neutral-950">{personal.website}</span>}
          </div>
        </div>
        {summary && <p className="max-w-[240px] text-[9px] text-neutral-600 leading-snug">{summary}</p>}
      </header>

      <div className="grid grid-cols-12 gap-4">
        {/* Left Stacked Panels */}
        <div className="col-span-7 space-y-3.5">
          <div
            className="p-3.5 rounded-xl bg-white border-2 border-neutral-900 space-y-2.5"
            style={{ boxShadow: '4px 4px 0px #171717' }}
          >
            <h2 className="text-[10px] font-black uppercase tracking-[0.14em]" style={{ color: accentColor }}>
              Experience
            </h2>
            {experience.map((exp) => (
              <div key={exp.id}>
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

          {hasItems(projects) && (
            <div
              className="p-3.5 rounded-xl bg-white border-2 border-neutral-900 space-y-2"
              style={{ boxShadow: '4px 4px 0px #171717' }}
            >
              <h2 className="text-[10px] font-black uppercase tracking-[0.14em]" style={{ color: accentColor }}>
                Projects
              </h2>
              {projects.map((proj) => (
                <div key={proj.id}>
                  <div className="text-[10px] font-bold text-neutral-950">{proj.name}</div>
                  {proj.description && <p className="text-[8.5px] text-neutral-600">{proj.description}</p>}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Right Stacked Panels with 5-Dot Scales */}
        <div className="col-span-5 space-y-3.5">
          {hasItems(skills) && (
            <div
              className="p-3.5 rounded-xl bg-white border-2 border-neutral-900 space-y-2"
              style={{ boxShadow: `4px 4px 0px ${accentColor}` }}
            >
              <h2 className="text-[10px] font-black uppercase tracking-[0.14em]" style={{ color: accentColor }}>
                Software &amp; Tools (5-Dot)
              </h2>
              <div className="space-y-1.5">
                {skills.slice(0, 8).map((sk, idx) => {
                  const pct = getSkillPct(sk, idx, skillRatings);
                  const dots = Math.max(1, Math.min(5, Math.round(pct / 20)));
                  return (
                    <div key={sk} className="flex items-center justify-between gap-2 text-[9px]">
                      <span className="font-bold text-neutral-900 truncate">{sk}</span>
                      <span className="flex items-center gap-1 shrink-0">
                        {[1, 2, 3, 4, 5].map((d) => (
                          <span
                            key={d}
                            className="w-2.5 h-2.5 rounded-full border border-neutral-900"
                            style={{ backgroundColor: d <= dots ? accentColor : 'transparent' }}
                          />
                        ))}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {hasItems(education) && (
            <div
              className="p-3.5 rounded-xl bg-white border-2 border-neutral-900 space-y-1.5"
              style={{ boxShadow: '4px 4px 0px #171717' }}
            >
              <h2 className="text-[10px] font-black uppercase tracking-[0.14em]" style={{ color: accentColor }}>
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
        </div>
      </div>
    </div>
  );
}

/**
 * 8. Magazine Cover Feature (PRO • ₹30)
 * Tall vertical portrait card on left, oversized serif display name overlapping photo edge, italic pull-quote, 3-col lower grid.
 */
export function MagazineCoverFeature({ resume, accentColor, fontFamily, spacing }) {
  const { personal = {}, summary = '', experience = [], education = [], projects = [], skills = [] } = resume || {};
  const s = getSpacingTokens(spacing);
  const fontClass = getFontClass(fontFamily);

  return (
    <div className={`a4-sheet ${fontClass} ${s.pagePad} text-neutral-900 bg-white space-y-4`}>
      {/* Cover Feature Top */}
      <div className="grid grid-cols-12 gap-4 items-center pb-4 border-b border-neutral-200">
        <div className="col-span-4">
          <ProfileAvatar
            personal={personal}
            accentColor={accentColor}
            defaultShape="rounded"
            sizeClass="w-full h-36"
            className="rounded-2xl shadow-md border border-neutral-200"
          />
        </div>
        <div className="col-span-8 -ml-6 relative z-10 bg-white/95 p-3 rounded-xl">
          <span className="text-[8.5px] font-bold uppercase tracking-[0.25em]" style={{ color: accentColor }}>
            FEATURE PROFILE
          </span>
          <h1 className="font-resume-serif text-[30px] font-bold tracking-tight text-neutral-950 leading-none mt-1">
            {personal.fullName || 'Your Name'}
          </h1>
          {personal.jobTitle && (
            <p className="text-[11px] font-semibold text-neutral-700 mt-1">{personal.jobTitle}</p>
          )}
          {summary && (
            <blockquote
              className="mt-2.5 pl-3 border-l-3 font-resume-serif italic text-[9.5px] text-neutral-700 leading-relaxed"
              style={{ borderColor: accentColor }}
            >
              “{summary}”
            </blockquote>
          )}
        </div>
      </div>

      {/* 3-Column Lower Editorial Grid */}
      <div className="grid grid-cols-12 gap-4">
        <div className="col-span-5 space-y-3">
          <h2 className="font-resume-serif text-[11px] font-bold uppercase tracking-wider" style={{ color: accentColor }}>
            Experience
          </h2>
          {experience.map((exp) => (
            <div key={exp.id}>
              <div className="text-[10px] font-bold text-neutral-950">{exp.role}</div>
              <div className="text-[8.5px] text-neutral-500">
                {exp.company} · {exp.startDate} – {exp.current ? 'Present' : exp.endDate}
              </div>
              {hasItems(exp.bullets) && (
                <ul className="mt-1 space-y-0.5 text-[8.5px] text-neutral-700 list-disc pl-3">
                  {exp.bullets.filter(Boolean).slice(0, 2).map((b, i) => (
                    <li key={i}>{b}</li>
                  ))}
                </ul>
              )}
            </div>
          ))}
        </div>

        <div className="col-span-4 space-y-3">
          <h2 className="font-resume-serif text-[11px] font-bold uppercase tracking-wider" style={{ color: accentColor }}>
            Selected Works
          </h2>
          {projects.map((proj) => (
            <div key={proj.id}>
              <div className="text-[10px] font-bold text-neutral-950">{proj.name}</div>
              {proj.description && <p className="text-[8.5px] text-neutral-600">{proj.description}</p>}
            </div>
          ))}
          {hasItems(education) && (
            <div className="pt-2">
              <h2 className="font-resume-serif text-[11px] font-bold uppercase tracking-wider mb-1" style={{ color: accentColor }}>
                Education
              </h2>
              {education.map((edu) => (
                <div key={edu.id}>
                  <div className="text-[9.5px] font-bold">{edu.degree}</div>
                  <div className="text-[8.5px] text-neutral-600">{edu.school}</div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="col-span-3 space-y-3 border-l border-neutral-200 pl-3">
          <div>
            <h2 className="font-resume-serif text-[10px] font-bold uppercase tracking-wider mb-1" style={{ color: accentColor }}>
              Contact
            </h2>
            <div className="text-[8px] text-neutral-600 space-y-0.5 break-all">
              {personal.email && <div>{personal.email}</div>}
              {personal.phone && <div>{personal.phone}</div>}
              {personal.location && <div>{personal.location}</div>}
              {personal.website && <div className="font-bold text-neutral-900">{personal.website}</div>}
            </div>
          </div>

          {hasItems(skills) && (
            <div>
              <h2 className="font-resume-serif text-[10px] font-bold uppercase tracking-wider mb-1" style={{ color: accentColor }}>
                Skills
              </h2>
              <div className="space-y-0.5 text-[8.5px] text-neutral-700">
                {skills.slice(0, 10).map((sk) => (
                  <div key={sk}>• {sk}</div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

/**
 * 9. Infographic Career Roadmap (PRO • ₹30)
 * Numbered circular pins connecting Experience & Education chronologically + 3-card Key Metrics highlight bar at top.
 */
export function InfographicCareerRoadmap({ resume, accentColor, fontFamily, spacing }) {
  const { meta = {}, personal = {}, summary = '', experience = [], education = [], skills = [] } = resume || {};
  const s = getSpacingTokens(spacing);
  const fontClass = getFontClass(fontFamily);
  const metrics = meta?.metrics || {};
  const milestones = [
    ...experience.map((e) => ({
      id: e.id,
      title: e.role,
      sub: e.company,
      date: `${e.startDate} – ${e.current ? 'Present' : e.endDate}`,
      bullets: e.bullets,
      kind: 'Work',
    })),
    ...education.map((ed) => ({
      id: ed.id,
      title: ed.degree,
      sub: ed.school,
      date: ed.endDate || ed.startDate,
      bullets: ed.highlights ? [ed.highlights] : [],
      kind: 'Edu',
    })),
  ];

  return (
    <div className={`a4-sheet ${fontClass} ${s.pagePad} text-neutral-900 bg-white space-y-4`}>
      <header className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-[24px] font-extrabold tracking-tight text-neutral-950">
            {personal.fullName || 'Your Name'}
          </h1>
          {personal.jobTitle && (
            <p className="text-[11px] font-bold mt-0.5" style={{ color: accentColor }}>
              {personal.jobTitle}
            </p>
          )}
          <div className="mt-1 flex flex-wrap gap-x-3 text-[8.5px] text-neutral-600">
            {personal.email && <span>{personal.email}</span>}
            {personal.phone && <span>{personal.phone}</span>}
            {personal.location && <span>{personal.location}</span>}
          </div>
        </div>
        {summary && <p className="max-w-[260px] text-[9px] text-neutral-600 leading-relaxed">{summary}</p>}
      </header>

      {/* 3-Card Key Metrics Bar */}
      <div className="grid grid-cols-3 gap-3">
        {[
          { label: 'Experience', val: metrics.years || `${experience.length || 3}+ Roles` },
          { label: 'Delivered', val: metrics.projects || '20+ Projects' },
          { label: 'Core Skills', val: metrics.builtArea || `${skills.length || 8} Tools` },
        ].map((m) => (
          <div
            key={m.label}
            className="p-2.5 rounded-xl border text-center"
            style={{ backgroundColor: hexToRgba(accentColor, 0.06), borderColor: hexToRgba(accentColor, 0.25) }}
          >
            <div className="text-[13px] font-extrabold" style={{ color: accentColor }}>
              {m.val}
            </div>
            <div className="text-[8px] font-bold uppercase tracking-widest text-neutral-600">{m.label}</div>
          </div>
        ))}
      </div>

      {/* Numbered Career Roadmap Pins */}
      <section className="space-y-3 border-l-2 pl-5 ml-3" style={{ borderColor: hexToRgba(accentColor, 0.35) }}>
        {milestones.map((m, idx) => (
          <div key={m.id} className="relative">
            <span
              className="absolute -left-[31px] top-0 w-5 h-5 rounded-full text-[8px] font-extrabold text-white flex items-center justify-center shadow-xs"
              style={{ backgroundColor: accentColor }}
            >
              {String(idx + 1).padStart(2, '0')}
            </span>
            <div className="flex items-baseline justify-between gap-2">
              <span className="text-[10.5px] font-bold text-neutral-950">
                {m.title} <span className="font-normal text-neutral-600">· {m.sub}</span>
              </span>
              <span className="text-[8px] font-mono text-neutral-500 shrink-0">{m.date}</span>
            </div>
            {hasItems(m.bullets) && (
              <ul className="mt-1 space-y-0.5 text-[9px] text-neutral-700 list-disc pl-3.5">
                {m.bullets.filter(Boolean).map((b, i) => (
                  <li key={i}>{b}</li>
                ))}
              </ul>
            )}
          </div>
        ))}
      </section>

      {hasItems(skills) && (
        <section className="pt-2 border-t border-neutral-200">
          <div className="flex flex-wrap gap-1.5">
            {skills.map((sk) => (
              <span
                key={sk}
                className="px-2.5 py-0.5 rounded-full text-[8.5px] font-semibold"
                style={{ backgroundColor: hexToRgba(accentColor, 0.1), color: accentColor }}
              >
                {sk}
              </span>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

/**
 * 10. Obsidian & Amber Glass (PRO • ₹30)
 * Flagship Resumova visual template: angled orange-and-black header, glowing circular photo ring,
 * SVG circular skill charts, iconized Languages/Interests row, scannable Portfolio QR code.
 */
export function ObsidianAmberGlass({ resume, accentColor, fontFamily, spacing }) {
  const {
    personal = {},
    summary = '',
    experience = [],
    education = [],
    projects = [],
    skills = [],
    skillRatings = {},
    languages = [],
    interests = [],
  } = resume || {};
  const s = getSpacingTokens(spacing);
  const fontClass = getFontClass(fontFamily);
  const qrUrl = getPortfolioUrl(personal);

  return (
    <div className={`a4-sheet ${fontClass} text-neutral-900 bg-white flex flex-col`}>
      {/* Angled Orange-and-Black Geometric Header */}
      <header className="relative bg-[#0b0b0d] text-white px-[12mm] py-[9mm] overflow-hidden shrink-0">
        <div
          className="absolute -right-12 -top-12 w-72 h-52 -rotate-12 opacity-90 pointer-events-none"
          style={{ background: `linear-gradient(135deg, ${accentColor}, #f59e0b)` }}
        />
        <div className="relative z-10 flex items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <ProfileAvatar
              personal={personal}
              accentColor={accentColor}
              defaultShape="circle"
              sizeClass="w-20 h-20"
              className="ring-3 bg-neutral-900 text-white shadow-xl"
              style={{ boxShadow: `0 0 0 3px ${accentColor}` }}
            />
            <div>
              <h1 className="text-[23px] font-extrabold tracking-tight text-white leading-tight">
                {personal.fullName || 'Your Name'}
              </h1>
              {personal.jobTitle && (
                <p className="text-[11px] font-bold uppercase tracking-wider mt-0.5" style={{ color: '#fdba74' }}>
                  {personal.jobTitle}
                </p>
              )}
              <div className="mt-1.5 flex flex-wrap gap-x-3 text-[8.5px] text-neutral-300">
                {personal.email && <span>{personal.email}</span>}
                {personal.phone && <span>{personal.phone}</span>}
                {personal.location && <span>{personal.location}</span>}
              </div>
            </div>
          </div>

          {personal.showQrCode && qrUrl && (
            <div className="p-1.5 rounded-xl bg-white shadow-lg shrink-0">
              <QRCodeSVG value={qrUrl} size={48} />
            </div>
          )}
        </div>
      </header>

      <div className="px-[12mm] py-[8mm] space-y-4 flex-1">
        {summary && (
          <div
            className={`p-3 rounded-xl border ${s.bodyText} text-neutral-700 leading-relaxed`}
            style={{ backgroundColor: hexToRgba(accentColor, 0.05), borderColor: hexToRgba(accentColor, 0.2) }}
          >
            {summary}
          </div>
        )}

        {/* SVG Circular Skill Charts */}
        {hasItems(skills) && (
          <div className="grid grid-cols-6 gap-2 py-1">
            {skills.slice(0, 6).map((sk, idx) => (
              <RadialDonut key={sk} label={sk} pct={getSkillPct(sk, idx, skillRatings)} accentColor={accentColor} />
            ))}
          </div>
        )}

        <div className="grid grid-cols-12 gap-5">
          <div className="col-span-7 space-y-3">
            <h2 className="text-[10px] font-extrabold uppercase tracking-[0.15em]" style={{ color: accentColor }}>
              Experience
            </h2>
            {experience.map((exp) => (
              <div key={exp.id} className="border-l-2 pl-2.5" style={{ borderColor: accentColor }}>
                <div className="flex items-baseline justify-between gap-2">
                  <span className="text-[10.5px] font-bold text-neutral-950">{exp.role}</span>
                  <span className="text-[8px] font-mono text-neutral-500">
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
              <section>
                <h2 className="text-[10px] font-extrabold uppercase tracking-[0.15em] mb-1.5" style={{ color: accentColor }}>
                  Projects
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

            {hasItems(education) && (
              <section>
                <h2 className="text-[10px] font-extrabold uppercase tracking-[0.15em] mb-1.5" style={{ color: accentColor }}>
                  Education
                </h2>
                {education.map((edu) => (
                  <div key={edu.id}>
                    <div className="text-[9.5px] font-bold text-neutral-950">{edu.degree}</div>
                    <div className="text-[8.5px] text-neutral-600">{edu.school}</div>
                  </div>
                ))}
              </section>
            )}

            {(hasItems(languages) || hasItems(interests)) && (
              <section className="p-2.5 rounded-xl bg-neutral-50 border border-neutral-200/80 space-y-1.5">
                {hasItems(languages) && (
                  <div className="text-[8.5px] text-neutral-700">
                    <span className="font-bold uppercase tracking-wider mr-1" style={{ color: accentColor }}>
                      Languages:
                    </span>
                    {languages.join(' · ')}
                  </div>
                )}
                {hasItems(interests) && (
                  <div className="flex flex-wrap gap-1 pt-0.5">
                    {interests.map((item, idx) => {
                      const Icon = INTEREST_ICONS[item?.icon] || Compass;
                      return (
                        <span
                          key={idx}
                          className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-white border border-neutral-200 text-[8px] font-semibold"
                        >
                          <Icon className="w-2.5 h-2.5" style={{ color: accentColor }} />
                          <span>{typeof item === 'string' ? item : item.name}</span>
                        </span>
                      );
                    })}
                  </div>
                )}
              </section>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
