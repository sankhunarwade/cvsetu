import { QRCodeSVG } from 'qrcode.react';
import ProfileAvatar from './ProfileAvatar';
import { getFontClass, getSpacingTokens, hasItems, hexToRgba } from './templateHelpers';

function formatCert(c) {
  if (!c) return '';
  if (typeof c === 'string') return c;
  return [c.name, c.issuer, c.year].filter(Boolean).join(' · ');
}

function getPortfolioUrl(personal) {
  const raw = personal.website || personal.behance || personal.dribbble || personal.figma || personal.archdaily || '';
  if (!raw) return '';
  return raw.startsWith('http') ? raw : `https://${raw}`;
}

function PortfolioStrip({ personal, className = '' }) {
  const items = [
    personal.website && { label: 'WEB', val: personal.website },
    personal.behance && { label: 'BEHANCE', val: personal.behance },
    personal.dribbble && { label: 'DRIBBBLE', val: personal.dribbble },
    personal.figma && { label: 'FIGMA', val: personal.figma },
    personal.archdaily && { label: 'ARCHDAILY', val: personal.archdaily },
    personal.instagram && { label: 'IG', val: personal.instagram },
    personal.linkedin && { label: 'IN', val: personal.linkedin },
  ].filter(Boolean);

  if (!items.length) return null;
  return (
    <div className={`flex flex-wrap gap-x-3 gap-y-1 text-[9px] text-neutral-600 ${className}`}>
      {items.map((item) => (
        <span key={item.label} className="inline-flex items-center gap-1">
          <span className="font-bold tracking-wider text-neutral-400">{item.label}</span>
          <span className="font-medium text-neutral-800">{item.val}</span>
        </span>
      ))}
    </div>
  );
}

function QrBadge({ personal, size = 48, light = false }) {
  const url = getPortfolioUrl(personal);
  if (!personal.showQrCode || !url) return null;
  return (
    <div className="flex flex-col items-center gap-0.5 shrink-0">
      <div className={`p-1 rounded ${light ? 'bg-white' : 'bg-white border border-neutral-200'}`}>
        <QRCodeSVG value={url} size={size} />
      </div>
      <span className={`text-[7.5px] uppercase tracking-widest font-semibold ${light ? 'text-white/75' : 'text-neutral-500'}`}>
        Portfolio
      </span>
    </div>
  );
}

function ProjectTags({ proj, accentColor }) {
  const tags = [proj.typology, proj.area, proj.tools || proj.tech].filter(Boolean);
  if (!tags.length) return null;
  return (
    <div className="flex flex-wrap gap-1 mt-1">
      {tags.map((t, i) => (
        <span
          key={`${proj.id}-tag-${i}`}
          className="px-1.5 py-0.5 text-[8.5px] font-medium rounded border"
          style={{
            borderColor: hexToRgba(accentColor, 0.28),
            backgroundColor: hexToRgba(accentColor, 0.06),
            color: accentColor,
          }}
        >
          {t}
        </span>
      ))}
    </div>
  );
}

/**
 * 1. Minimal Atelier (Free)
 * Architectural drafting sheet aesthetic: 0.5px hairline grid rules, uppercase tracked micro-labels, monospace dates/areas.
 */
export function MinimalAtelier({ resume, accentColor, fontFamily, spacing }) {
  const {
    meta = {},
    personal = {},
    summary = '',
    experience = [],
    education = [],
    projects = [],
    skills = [],
    certifications = [],
    languages = [],
  } = resume || {};
  const s = getSpacingTokens(spacing);
  const fontClass = getFontClass(fontFamily);

  return (
    <div className={`a4-sheet ${fontClass} ${s.pagePad} text-neutral-900 bg-white flex flex-col justify-between`}>
      <div>
        {/* Drafting Sheet Header */}
        <header className="pb-4 mb-4 border-b border-neutral-300 flex items-start justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="text-[8.5px] font-mono uppercase tracking-[0.22em] text-neutral-400">
                SHEET 01 / CURRICULUM VITAE
              </span>
              {personal.registrationNo && (
                <span
                  className="text-[8.5px] font-mono px-1.5 py-0.5 border"
                  style={{ borderColor: accentColor, color: accentColor }}
                >
                  {personal.registrationNo}
                </span>
              )}
            </div>
            <h1 className="text-[24px] font-light tracking-tight text-neutral-950 uppercase">
              {personal.fullName || 'Your Name'}
            </h1>
            {personal.jobTitle && (
              <p className="text-[11px] uppercase tracking-[0.16em] font-semibold" style={{ color: accentColor }}>
                {personal.jobTitle}
              </p>
            )}
          </div>

          <div className="flex items-start gap-3">
            <div className="text-right font-mono text-[9px] text-neutral-600 space-y-0.5">
              {personal.email && <div>{personal.email}</div>}
              {personal.phone && <div>{personal.phone}</div>}
              {personal.location && <div>{personal.location}</div>}
              {personal.website && <div className="font-semibold text-neutral-900">{personal.website}</div>}
            </div>
            <QrBadge personal={personal} size={46} />
          </div>
        </header>

        <PortfolioStrip personal={personal} className="pb-3 mb-4 border-b border-neutral-200" />

        {/* Summary / Thesis */}
        {(summary || (meta?.experienceMode === 'fresher' && meta?.thesisTitle)) && (
          <section className="mb-4 pb-3 border-b border-neutral-200 grid grid-cols-12 gap-3">
            <div className="col-span-3 text-[8.5px] font-mono uppercase tracking-[0.18em] text-neutral-400 pt-0.5">
              01 / Profile
            </div>
            <div className="col-span-9 space-y-1.5">
              {summary && <p className={`${s.bodyText} text-neutral-700 leading-relaxed`}>{summary}</p>}
              {meta?.experienceMode === 'fresher' && meta?.thesisTitle && (
                <p className="text-[9.5px] font-mono text-neutral-800">
                  <span className="font-bold uppercase tracking-wider" style={{ color: accentColor }}>
                    Thesis:{' '}
                  </span>
                  {meta.thesisTitle}
                </p>
              )}
            </div>
          </section>
        )}

        {/* Selected Projects */}
        {hasItems(projects) && (
          <section className="mb-4 pb-3 border-b border-neutral-200 grid grid-cols-12 gap-3">
            <div className="col-span-3 text-[8.5px] font-mono uppercase tracking-[0.18em] text-neutral-400 pt-0.5">
              02 / Works
            </div>
            <div className="col-span-9 space-y-2.5">
              {projects.map((proj) => (
                <div key={proj.id} className="border-l pl-2.5 border-neutral-300">
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="text-[11px] font-semibold text-neutral-950">{proj.name}</span>
                    <span className="text-[8.5px] font-mono text-neutral-500">
                      {[proj.typology, proj.area].filter(Boolean).join(' • ')}
                    </span>
                  </div>
                  {proj.description && <p className={`${s.bodyText} text-neutral-600 mt-0.5`}>{proj.description}</p>}
                  {(proj.tools || proj.tech) && (
                    <p className="text-[8.5px] font-mono text-neutral-500 mt-0.5">
                      TOOLS: {proj.tools || proj.tech}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Experience */}
        {hasItems(experience) && (
          <section className="mb-4 pb-3 border-b border-neutral-200 grid grid-cols-12 gap-3">
            <div className="col-span-3 text-[8.5px] font-mono uppercase tracking-[0.18em] text-neutral-400 pt-0.5">
              03 / Practice
            </div>
            <div className="col-span-9 space-y-3">
              {experience.map((exp) => (
                <div key={exp.id}>
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="text-[11px] font-semibold text-neutral-950">
                      {exp.role} — <span className="font-normal text-neutral-700">{exp.company}</span>
                    </span>
                    <span className="text-[8.5px] font-mono text-neutral-500 shrink-0">
                      {exp.startDate} – {exp.current ? 'Present' : exp.endDate}
                    </span>
                  </div>
                  {hasItems(exp.bullets) && (
                    <ul className="mt-1 space-y-0.5 text-[9.5px] text-neutral-700 list-disc pl-3.5">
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

        {/* Education & Tools */}
        <section className="grid grid-cols-12 gap-3">
          <div className="col-span-3 text-[8.5px] font-mono uppercase tracking-[0.18em] text-neutral-400 pt-0.5">
            04 / Specs
          </div>
          <div className="col-span-9 grid grid-cols-2 gap-4">
            {hasItems(education) && (
              <div className="space-y-1.5">
                <div className="text-[8.5px] font-mono uppercase tracking-wider text-neutral-500">Education</div>
                {education.map((edu) => (
                  <div key={edu.id}>
                    <div className="text-[10px] font-semibold text-neutral-900">{edu.degree}</div>
                    <div className="text-[9px] text-neutral-600">{edu.school}</div>
                    <div className="text-[8.5px] font-mono text-neutral-400">{edu.endDate || edu.startDate}</div>
                  </div>
                ))}
              </div>
            )}
            <div className="space-y-1.5">
              {hasItems(skills) && (
                <div>
                  <div className="text-[8.5px] font-mono uppercase tracking-wider text-neutral-500 mb-1">
                    Software &amp; Craft
                  </div>
                  <p className="text-[9.5px] text-neutral-800 leading-relaxed">{skills.join(' · ')}</p>
                </div>
              )}
              {(hasItems(certifications) || hasItems(languages)) && (
                <div className="pt-1 text-[8.5px] font-mono text-neutral-500">
                  {[...certifications.map(formatCert), ...languages].filter(Boolean).slice(0, 4).join(' • ')}
                </div>
              )}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}

/**
 * 2. Studio Grid Fresher (Free)
 * 12-column editorial grid designed for design freshers with top portfolio bar and central projects showcase.
 */
export function StudioGridFresher({ resume, accentColor, fontFamily, spacing }) {
  const {
    meta = {},
    personal = {},
    summary = '',
    experience = [],
    education = [],
    projects = [],
    skills = [],
  } = resume || {};
  const s = getSpacingTokens(spacing);
  const fontClass = getFontClass(fontFamily);

  return (
    <div className={`a4-sheet ${fontClass} ${s.pagePad} text-neutral-900 bg-white`}>
      {/* Top Portfolio Strip */}
      <div
        className="px-3 py-1.5 rounded-lg mb-4 flex items-center justify-between gap-2 text-[9px] font-semibold text-white"
        style={{ backgroundColor: accentColor }}
      >
        <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5">
          {personal.website && <span>{personal.website}</span>}
          {personal.behance && <span>{personal.behance}</span>}
          {personal.figma && <span>{personal.figma}</span>}
          {personal.dribbble && <span>{personal.dribbble}</span>}
          {!personal.website && !personal.behance && <span>Design &amp; Portfolio CV</span>}
        </div>
        {personal.registrationNo && <span className="font-mono opacity-90">{personal.registrationNo}</span>}
      </div>

      {/* 12-Column Header */}
      <header className="grid grid-cols-12 gap-4 items-center pb-4 mb-4 border-b border-neutral-200">
        <div className="col-span-8">
          <h1 className="text-[24px] font-extrabold tracking-tight text-neutral-950 leading-none">
            {personal.fullName || 'Your Name'}
          </h1>
          {personal.jobTitle && (
            <p className="text-[11.5px] font-semibold mt-1" style={{ color: accentColor }}>
              {personal.jobTitle}
            </p>
          )}
          {summary && <p className={`${s.bodyText} text-neutral-600 mt-2 leading-relaxed`}>{summary}</p>}
        </div>
        <div className="col-span-4 flex items-center justify-end gap-3">
          <div className="text-right text-[9px] text-neutral-600 space-y-0.5">
            {personal.email && <div>{personal.email}</div>}
            {personal.phone && <div>{personal.phone}</div>}
            {personal.location && <div>{personal.location}</div>}
            {personal.instagram && <div>{personal.instagram}</div>}
          </div>
          <QrBadge personal={personal} size={46} />
        </div>
      </header>

      {/* Center Stage: Academic & Personal Projects */}
      {hasItems(projects) && (
        <section className="mb-4">
          <div className="flex items-center justify-between mb-2">
            <h2 className="text-[10px] font-extrabold uppercase tracking-[0.14em]" style={{ color: accentColor }}>
              Featured Projects &amp; Case Studies
            </h2>
            {meta?.thesisTitle && (
              <span className="text-[8.5px] font-semibold text-neutral-500">Thesis: {meta.thesisTitle}</span>
            )}
          </div>
          <div className="grid grid-cols-2 gap-2.5">
            {projects.map((proj) => (
              <div
                key={proj.id}
                className="p-2.5 rounded-xl border border-neutral-200 bg-neutral-50/70"
              >
                <div className="flex items-start justify-between gap-2">
                  <h3 className="text-[11px] font-bold text-neutral-950">{proj.name}</h3>
                  {proj.link && <span className="text-[8px] font-mono text-neutral-500 truncate max-w-[90px]">{proj.link}</span>}
                </div>
                {proj.description && <p className="text-[9.5px] text-neutral-600 mt-1 leading-snug">{proj.description}</p>}
                <ProjectTags proj={proj} accentColor={accentColor} />
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Lower 12-Col Grid: Experience + Education + Tools */}
      <div className="grid grid-cols-12 gap-4">
        <div className="col-span-7 space-y-3">
          {hasItems(experience) && (
            <section>
              <h2 className="text-[10px] font-extrabold uppercase tracking-[0.14em] mb-2" style={{ color: accentColor }}>
                Internships &amp; Experience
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
                    <div className="text-[9.5px] font-medium text-neutral-600">{exp.company}</div>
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
        </div>

        <div className="col-span-5 space-y-3">
          {hasItems(education) && (
            <section>
              <h2 className="text-[10px] font-extrabold uppercase tracking-[0.14em] mb-2" style={{ color: accentColor }}>
                Education
              </h2>
              <div className="space-y-2">
                {education.map((edu) => (
                  <div key={edu.id} className="p-2 rounded-lg border border-neutral-200">
                    <div className="text-[10px] font-bold text-neutral-950">{edu.degree}</div>
                    <div className="text-[9px] text-neutral-600">{edu.school}</div>
                    <div className="text-[8.5px] text-neutral-400 mt-0.5">{edu.endDate || edu.startDate}</div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {hasItems(skills) && (
            <section>
              <h2 className="text-[10px] font-extrabold uppercase tracking-[0.14em] mb-2" style={{ color: accentColor }}>
                Software &amp; Skills
              </h2>
              <div className="flex flex-wrap gap-1">
                {skills.map((sk) => (
                  <span
                    key={sk}
                    className="px-2 py-0.5 rounded-md text-[8.5px] font-semibold border border-neutral-200 bg-white text-neutral-800"
                  >
                    {sk}
                  </span>
                ))}
              </div>
            </section>
          )}
        </div>
      </div>
    </div>
  );
}

/**
 * 3. Monochrome Swiss (Free)
 * Bold International Typographic Style: oversized grotesk name, stark black/white rules, asymmetrical split.
 */
export function MonochromeSwiss({ resume, accentColor, fontFamily, spacing }) {
  const {
    personal = {},
    summary = '',
    experience = [],
    education = [],
    projects = [],
    skills = [],
    certifications = [],
  } = resume || {};
  const s = getSpacingTokens(spacing);
  const fontClass = getFontClass(fontFamily);

  return (
    <div className={`a4-sheet ${fontClass} ${s.pagePad} text-black bg-white`}>
      {/* Oversized Swiss Header */}
      <header className="border-b-4 border-black pb-4 mb-5">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h1 className="text-[32px] font-black tracking-tighter uppercase leading-[0.95]">
              {personal.fullName || 'YOUR NAME'}
            </h1>
            {personal.jobTitle && (
              <p className="text-[12px] font-bold uppercase tracking-[0.12em] mt-2" style={{ color: accentColor }}>
                {personal.jobTitle}
              </p>
            )}
          </div>
          <QrBadge personal={personal} size={48} />
        </div>
        <div className="mt-3 pt-2 border-t border-black/20 flex flex-wrap gap-x-4 gap-y-1 text-[9px] font-semibold">
          {personal.email && <span>{personal.email}</span>}
          {personal.phone && <span>{personal.phone}</span>}
          {personal.location && <span>{personal.location}</span>}
          {personal.website && <span>{personal.website}</span>}
          {personal.registrationNo && <span className="font-mono">REG: {personal.registrationNo}</span>}
        </div>
      </header>

      {/* Asymmetrical 2-Column Body */}
      <div className="grid grid-cols-12 gap-6">
        {/* Left 4 cols: Statement, Skills, Education */}
        <aside className="col-span-4 space-y-5 border-r border-black/20 pr-4">
          {summary && (
            <section>
              <h2 className="text-[9.5px] font-black uppercase tracking-[0.15em] mb-1.5">Statement</h2>
              <p className="text-[9.5px] leading-relaxed text-neutral-800">{summary}</p>
            </section>
          )}

          {hasItems(skills) && (
            <section>
              <h2 className="text-[9.5px] font-black uppercase tracking-[0.15em] mb-1.5">Tools &amp; Disciplines</h2>
              <ul className="space-y-0.5 text-[9.5px] font-medium">
                {skills.map((sk) => (
                  <li key={sk} className="border-b border-neutral-200 py-0.5">
                    {sk}
                  </li>
                ))}
              </ul>
            </section>
          )}

          {hasItems(education) && (
            <section>
              <h2 className="text-[9.5px] font-black uppercase tracking-[0.15em] mb-1.5">Education</h2>
              <div className="space-y-2">
                {education.map((edu) => (
                  <div key={edu.id}>
                    <div className="text-[10px] font-bold">{edu.degree}</div>
                    <div className="text-[9px] text-neutral-600">{edu.school}</div>
                    <div className="text-[8.5px] font-mono text-neutral-500">{edu.endDate || edu.startDate}</div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {hasItems(certifications) && (
            <section>
              <h2 className="text-[9.5px] font-black uppercase tracking-[0.15em] mb-1.5">Credentials</h2>
              <div className="text-[9px] text-neutral-700 space-y-0.5">
                {certifications.map((c, i) => (
                  <div key={c?.id || i}>— {formatCert(c)}</div>
                ))}
              </div>
            </section>
          )}
        </aside>

        {/* Right 8 cols: Experience + Selected Projects */}
        <main className="col-span-8 space-y-5">
          {hasItems(experience) && (
            <section>
              <h2 className="text-[10px] font-black uppercase tracking-[0.18em] border-b-2 border-black pb-1 mb-3">
                Experience
              </h2>
              <div className="space-y-3">
                {experience.map((exp) => (
                  <div key={exp.id}>
                    <div className="flex items-baseline justify-between gap-2">
                      <h3 className="text-[11.5px] font-extrabold">{exp.role}</h3>
                      <span className="text-[8.5px] font-mono font-bold">
                        {exp.startDate} — {exp.current ? 'NOW' : exp.endDate}
                      </span>
                    </div>
                    <div className="text-[10px] font-semibold" style={{ color: accentColor }}>
                      {exp.company}
                    </div>
                    {hasItems(exp.bullets) && (
                      <ul className="mt-1 space-y-0.5 text-[9.5px] text-neutral-800 list-square pl-4">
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
              <h2 className="text-[10px] font-black uppercase tracking-[0.18em] border-b-2 border-black pb-1 mb-3">
                Selected Projects
              </h2>
              <div className="space-y-2.5">
                {projects.map((proj) => (
                  <div key={proj.id}>
                    <div className="flex items-baseline justify-between">
                      <span className="text-[11px] font-bold">{proj.name}</span>
                      <span className="text-[8.5px] font-mono text-neutral-500">
                        {[proj.typology, proj.area].filter(Boolean).join(' / ')}
                      </span>
                    </div>
                    {proj.description && <p className="text-[9.5px] text-neutral-700 mt-0.5">{proj.description}</p>}
                  </div>
                ))}
              </div>
            </section>
          )}
        </main>
      </div>
    </div>
  );
}

/**
 * 4. Drafting Line (Free)
 * Architecture-student friendly layout with a vertical ruler/tick-mark timeline on the left margin.
 */
export function DraftingLine({ resume, accentColor, fontFamily, spacing }) {
  const {
    meta = {},
    personal = {},
    summary = '',
    experience = [],
    education = [],
    projects = [],
    skills = [],
  } = resume || {};
  const s = getSpacingTokens(spacing);
  const fontClass = getFontClass(fontFamily);

  return (
    <div className={`a4-sheet ${fontClass} p-[12mm] text-neutral-900 bg-white flex gap-4`}>
      {/* Left Architectural Ruler Margin */}
      <div
        className="w-6 shrink-0 border-r border-neutral-300 flex flex-col justify-between py-2 select-none"
        aria-hidden="true"
      >
        {Array.from({ length: 24 }).map((_, idx) => (
          <div key={idx} className="flex items-center justify-end gap-1">
            <span className="text-[7px] font-mono text-neutral-400">
              {idx % 4 === 0 ? `${idx * 10}` : ''}
            </span>
            <span
              className="block h-[1px] bg-neutral-400"
              style={{ width: idx % 4 === 0 ? '10px' : '5px' }}
            />
          </div>
        ))}
      </div>

      {/* Main Content */}
      <div className="flex-1 min-w-0">
        <header className="pb-3 mb-4 border-b-2 flex items-start justify-between gap-4" style={{ borderColor: accentColor }}>
          <div>
            <h1 className="text-[22px] font-bold tracking-tight text-neutral-950">
              {personal.fullName || 'Your Name'}
            </h1>
            <p className="text-[11px] font-mono uppercase tracking-wider mt-0.5" style={{ color: accentColor }}>
              {personal.jobTitle || 'Architectural Designer'}
            </p>
            <div className="mt-2 flex flex-wrap gap-x-3 gap-y-0.5 text-[9px] font-mono text-neutral-600">
              {personal.email && <span>{personal.email}</span>}
              {personal.phone && <span>{personal.phone}</span>}
              {personal.location && <span>{personal.location}</span>}
              {personal.registrationNo && <span className="font-bold text-neutral-900">{personal.registrationNo}</span>}
            </div>
          </div>
          <QrBadge personal={personal} size={44} />
        </header>

        {summary && <p className={`${s.bodyText} text-neutral-700 mb-4 leading-relaxed`}>{summary}</p>}

        {meta?.thesisTitle && (
          <div
            className="mb-4 px-3 py-2 rounded border-l-4 text-[9.5px]"
            style={{ borderColor: accentColor, backgroundColor: hexToRgba(accentColor, 0.06) }}
          >
            <span className="font-mono font-bold uppercase tracking-wider" style={{ color: accentColor }}>
              Architectural Thesis:{' '}
            </span>
            <span className="font-semibold text-neutral-900">{meta.thesisTitle}</span>
          </div>
        )}

        {/* Vertical Timeline Sections */}
        <div className="space-y-4 border-l border-neutral-300 pl-4 ml-1">
          {hasItems(education) && (
            <section className="relative">
              <span
                className="absolute -left-[21px] top-1 w-2.5 h-2.5 rounded-full border-2 bg-white"
                style={{ borderColor: accentColor }}
              />
              <h2 className="text-[10px] font-mono font-bold uppercase tracking-[0.14em] mb-2" style={{ color: accentColor }}>
                Education
              </h2>
              <div className="space-y-1.5">
                {education.map((edu) => (
                  <div key={edu.id} className="flex items-baseline justify-between gap-2">
                    <div>
                      <span className="text-[10.5px] font-bold text-neutral-950">{edu.degree}</span>
                      <span className="text-[9.5px] text-neutral-600"> — {edu.school}</span>
                    </div>
                    <span className="text-[8.5px] font-mono text-neutral-500">{edu.endDate || edu.startDate}</span>
                  </div>
                ))}
              </div>
            </section>
          )}

          {hasItems(experience) && (
            <section className="relative">
              <span
                className="absolute -left-[21px] top-1 w-2.5 h-2.5 rounded-full border-2 bg-white"
                style={{ borderColor: accentColor }}
              />
              <h2 className="text-[10px] font-mono font-bold uppercase tracking-[0.14em] mb-2" style={{ color: accentColor }}>
                Internships &amp; Practice
              </h2>
              <div className="space-y-2.5">
                {experience.map((exp) => (
                  <div key={exp.id}>
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="text-[10.5px] font-bold text-neutral-950">
                        {exp.role} <span className="font-normal text-neutral-600">@ {exp.company}</span>
                      </span>
                      <span className="text-[8.5px] font-mono text-neutral-500">
                        {exp.startDate} – {exp.current ? 'Present' : exp.endDate}
                      </span>
                    </div>
                    {hasItems(exp.bullets) && (
                      <ul className="mt-1 space-y-0.5 text-[9.5px] text-neutral-700 list-disc pl-3.5">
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
            <section className="relative">
              <span
                className="absolute -left-[21px] top-1 w-2.5 h-2.5 rounded-full border-2 bg-white"
                style={{ borderColor: accentColor }}
              />
              <h2 className="text-[10px] font-mono font-bold uppercase tracking-[0.14em] mb-2" style={{ color: accentColor }}>
                Studio Projects &amp; Competitions
              </h2>
              <div className="space-y-2">
                {projects.map((proj) => (
                  <div key={proj.id}>
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="text-[10.5px] font-bold text-neutral-950">{proj.name}</span>
                      <span className="text-[8.5px] font-mono text-neutral-500">
                        {[proj.typology, proj.area].filter(Boolean).join(' • ')}
                      </span>
                    </div>
                    {proj.description && <p className="text-[9.5px] text-neutral-600 mt-0.5">{proj.description}</p>}
                  </div>
                ))}
              </div>
            </section>
          )}

          {hasItems(skills) && (
            <section className="relative">
              <span
                className="absolute -left-[21px] top-1 w-2.5 h-2.5 rounded-full border-2 bg-white"
                style={{ borderColor: accentColor }}
              />
              <h2 className="text-[10px] font-mono font-bold uppercase tracking-[0.14em] mb-1.5" style={{ color: accentColor }}>
                CAD, BIM &amp; Fabrication Tools
              </h2>
              <p className="text-[9.5px] font-mono text-neutral-800">{skills.join(' / ')}</p>
            </section>
          )}
        </div>
      </div>
    </div>
  );
}

/**
 * 5. Terracotta Frame (Free)
 * Warm, refined layout with earthy terracotta/orange accent bar, optional portrait frame, classic serif headings, software tags.
 */
export function TerracottaFrame({ resume, accentColor, fontFamily, spacing }) {
  const {
    personal = {},
    summary = '',
    experience = [],
    education = [],
    projects = [],
    skills = [],
    languages = [],
  } = resume || {};
  const s = getSpacingTokens(spacing);
  const fontClass = getFontClass(fontFamily);

  return (
    <div className={`a4-sheet ${fontClass} text-neutral-900 bg-white flex flex-col`}>
      {/* Warm Accent Bar */}
      <div className="h-3 w-full shrink-0" style={{ backgroundColor: accentColor }} />

      <div className={`${s.pagePad} flex-1`}>
        <header className="flex items-center justify-between gap-5 pb-4 mb-5 border-b border-neutral-200">
          <div className="flex items-center gap-4">
            <ProfileAvatar
              personal={personal}
              accentColor={accentColor}
              defaultShape="rounded"
              sizeClass="w-16 h-16"
              className="border-2"
              style={{ borderColor: hexToRgba(accentColor, 0.35) }}
            />
            <div>
              <h1 className="font-resume-serif text-[23px] font-bold text-neutral-950 leading-tight">
                {personal.fullName || 'Your Name'}
              </h1>
              {personal.jobTitle && (
                <p className="text-[11px] font-semibold mt-0.5" style={{ color: accentColor }}>
                  {personal.jobTitle}
                </p>
              )}
              <div className="mt-1.5 flex flex-wrap gap-x-3 gap-y-0.5 text-[9px] text-neutral-600">
                {personal.email && <span>{personal.email}</span>}
                {personal.phone && <span>{personal.phone}</span>}
                {personal.location && <span>{personal.location}</span>}
                {personal.website && <span className="font-semibold text-neutral-900">{personal.website}</span>}
              </div>
            </div>
          </div>
          <QrBadge personal={personal} size={46} />
        </header>

        {summary && (
          <section className="mb-4">
            <h2 className="font-resume-serif text-[12px] font-bold mb-1" style={{ color: accentColor }}>
              Studio Profile
            </h2>
            <p className={`${s.bodyText} text-neutral-700 leading-relaxed`}>{summary}</p>
          </section>
        )}

        <div className="grid grid-cols-12 gap-5">
          <div className="col-span-8 space-y-4">
            {hasItems(experience) && (
              <section>
                <h2 className="font-resume-serif text-[12px] font-bold pb-1 mb-2 border-b border-neutral-200" style={{ color: accentColor }}>
                  Experience
                </h2>
                <div className="space-y-3">
                  {experience.map((exp) => (
                    <div key={exp.id}>
                      <div className="flex items-baseline justify-between">
                        <span className="text-[11px] font-bold text-neutral-950">{exp.role}</span>
                        <span className="text-[8.5px] text-neutral-500">
                          {exp.startDate} – {exp.current ? 'Present' : exp.endDate}
                        </span>
                      </div>
                      <div className="text-[9.5px] font-medium text-neutral-600">{exp.company}</div>
                      {hasItems(exp.bullets) && (
                        <ul className="mt-1 space-y-0.5 text-[9.5px] text-neutral-700 list-disc pl-4">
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
                <h2 className="font-resume-serif text-[12px] font-bold pb-1 mb-2 border-b border-neutral-200" style={{ color: accentColor }}>
                  Selected Works
                </h2>
                <div className="space-y-2.5">
                  {projects.map((proj) => (
                    <div key={proj.id}>
                      <div className="text-[10.5px] font-bold text-neutral-950">{proj.name}</div>
                      {proj.description && <p className="text-[9.5px] text-neutral-600 mt-0.5">{proj.description}</p>}
                      <ProjectTags proj={proj} accentColor={accentColor} />
                    </div>
                  ))}
                </div>
              </section>
            )}
          </div>

          <aside className="col-span-4 space-y-4">
            {hasItems(education) && (
              <section>
                <h2 className="font-resume-serif text-[12px] font-bold pb-1 mb-2 border-b border-neutral-200" style={{ color: accentColor }}>
                  Education
                </h2>
                <div className="space-y-2">
                  {education.map((edu) => (
                    <div key={edu.id}>
                      <div className="text-[10px] font-bold text-neutral-900">{edu.degree}</div>
                      <div className="text-[9px] text-neutral-600">{edu.school}</div>
                      <div className="text-[8.5px] text-neutral-400">{edu.endDate || edu.startDate}</div>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {hasItems(skills) && (
              <section>
                <h2 className="font-resume-serif text-[12px] font-bold pb-1 mb-2 border-b border-neutral-200" style={{ color: accentColor }}>
                  Software Stack
                </h2>
                <div className="flex flex-wrap gap-1">
                  {skills.map((sk) => (
                    <span
                      key={sk}
                      className="px-2 py-0.5 rounded text-[8.5px] font-medium"
                      style={{
                        backgroundColor: hexToRgba(accentColor, 0.08),
                        color: accentColor,
                      }}
                    >
                      {sk}
                    </span>
                  ))}
                </div>
              </section>
            )}

            {hasItems(languages) && (
              <section>
                <h2 className="font-resume-serif text-[12px] font-bold pb-1 mb-1.5 border-b border-neutral-200" style={{ color: accentColor }}>
                  Languages
                </h2>
                <p className="text-[9px] text-neutral-700">{languages.join(' · ')}</p>
              </section>
            )}
          </aside>
        </div>
      </div>
    </div>
  );
}
