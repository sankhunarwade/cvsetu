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

/**
 * 6. Blueprint Dark Header (PRO • ₹30)
 * Matte obsidian header with subtle drafting-grid SVG pattern, COA Reg. badge, project metrics strip, crisp white 2-col body.
 */
export function BlueprintDarkHeader({ resume, accentColor, fontFamily, spacing }) {
  const {
    meta = {},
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
  const metrics = meta?.metrics || {};

  return (
    <div className={`a4-sheet ${fontClass} text-neutral-900 bg-white flex flex-col`}>
      {/* Matte Obsidian Header with Blueprint Grid SVG */}
      <header className="relative bg-[#0f1014] text-white px-[14mm] py-[10mm] overflow-hidden shrink-0">
        <svg
          className="absolute inset-0 w-full h-full opacity-15 pointer-events-none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
        >
          <defs>
            <pattern id="blueprint-grid" width="18" height="18" patternUnits="userSpaceOnUse">
              <path d="M 18 0 L 0 0 0 18" fill="none" stroke="#ffffff" strokeWidth="0.6" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#blueprint-grid)" />
        </svg>

        <div className="relative z-10 flex items-start justify-between gap-4">
          <div className="space-y-1">
            {personal.registrationNo && (
              <span
                className="inline-block px-2 py-0.5 rounded text-[8.5px] font-mono font-bold uppercase tracking-wider"
                style={{ backgroundColor: hexToRgba(accentColor, 0.25), color: '#fdba74', border: `1px solid ${accentColor}` }}
              >
                {personal.registrationNo}
              </span>
            )}
            <h1 className="text-[24px] font-extrabold tracking-tight text-white">
              {personal.fullName || 'Your Name'}
            </h1>
            {personal.jobTitle && (
              <p className="text-[11px] font-semibold uppercase tracking-[0.14em]" style={{ color: accentColor }}>
                {personal.jobTitle}
              </p>
            )}
            <div className="pt-1.5 flex flex-wrap gap-x-3 gap-y-0.5 text-[9px] text-neutral-300">
              {personal.email && <span>{personal.email}</span>}
              {personal.phone && <span>{personal.phone}</span>}
              {personal.location && <span>{personal.location}</span>}
              {personal.website && <span className="text-white font-semibold">{personal.website}</span>}
            </div>
          </div>

          <QrBadge personal={personal} size={46} light />
        </div>

        {/* Metrics Strip */}
        {(metrics.years || metrics.projects || metrics.builtArea) && (
          <div className="relative z-10 mt-4 pt-3 border-t border-white/15 grid grid-cols-3 gap-3">
            {metrics.years && (
              <div>
                <div className="text-[13px] font-extrabold" style={{ color: accentColor }}>
                  {metrics.years}
                </div>
                <div className="text-[8px] uppercase tracking-widest text-neutral-400">Practice</div>
              </div>
            )}
            {metrics.projects && (
              <div>
                <div className="text-[13px] font-extrabold" style={{ color: accentColor }}>
                  {metrics.projects}
                </div>
                <div className="text-[8px] uppercase tracking-widest text-neutral-400">Projects</div>
              </div>
            )}
            {metrics.builtArea && (
              <div>
                <div className="text-[13px] font-extrabold" style={{ color: accentColor }}>
                  {metrics.builtArea}
                </div>
                <div className="text-[8px] uppercase tracking-widest text-neutral-400">Built Area</div>
              </div>
            )}
          </div>
        )}
      </header>

      {/* Crisp White 2-Column Body */}
      <div className="px-[14mm] py-[10mm] grid grid-cols-12 gap-6 flex-1">
        <div className="col-span-8 space-y-4">
          {summary && (
            <section>
              <h2 className="text-[10px] font-bold uppercase tracking-[0.14em] mb-1.5" style={{ color: accentColor }}>
                Architectural Profile
              </h2>
              <p className={`${s.bodyText} text-neutral-700 leading-relaxed`}>{summary}</p>
            </section>
          )}

          {hasItems(experience) && (
            <section>
              <h2 className="text-[10px] font-bold uppercase tracking-[0.14em] pb-1 mb-2 border-b border-neutral-200" style={{ color: accentColor }}>
                Experience
              </h2>
              <div className="space-y-3">
                {experience.map((exp) => (
                  <div key={exp.id}>
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="text-[11px] font-bold text-neutral-950">{exp.role}</span>
                      <span className="text-[8.5px] font-mono text-neutral-500">
                        {exp.startDate} – {exp.current ? 'Present' : exp.endDate}
                      </span>
                    </div>
                    <div className="text-[9.5px] font-medium text-neutral-600">{exp.company}</div>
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
            <section>
              <h2 className="text-[10px] font-bold uppercase tracking-[0.14em] pb-1 mb-2 border-b border-neutral-200" style={{ color: accentColor }}>
                Key Built &amp; Design Works
              </h2>
              <div className="space-y-2">
                {projects.map((proj) => (
                  <div key={proj.id} className="p-2 rounded border border-neutral-200 bg-neutral-50/60">
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="text-[10.5px] font-bold text-neutral-950">{proj.name}</span>
                      <span className="text-[8.5px] font-mono" style={{ color: accentColor }}>
                        {[proj.typology, proj.area].filter(Boolean).join(' • ')}
                      </span>
                    </div>
                    {proj.description && <p className="text-[9px] text-neutral-600 mt-0.5">{proj.description}</p>}
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>

        <aside className="col-span-4 space-y-4">
          {hasItems(education) && (
            <section>
              <h2 className="text-[10px] font-bold uppercase tracking-[0.14em] pb-1 mb-2 border-b border-neutral-200" style={{ color: accentColor }}>
                Education
              </h2>
              <div className="space-y-2">
                {education.map((edu) => (
                  <div key={edu.id}>
                    <div className="text-[10px] font-bold text-neutral-900">{edu.degree}</div>
                    <div className="text-[9px] text-neutral-600">{edu.school}</div>
                    <div className="text-[8.5px] font-mono text-neutral-400">{edu.endDate || edu.startDate}</div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {hasItems(skills) && (
            <section>
              <h2 className="text-[10px] font-bold uppercase tracking-[0.14em] pb-1 mb-2 border-b border-neutral-200" style={{ color: accentColor }}>
                BIM &amp; Tools
              </h2>
              <div className="flex flex-wrap gap-1">
                {skills.map((sk) => (
                  <span key={sk} className="px-2 py-0.5 rounded bg-neutral-100 text-neutral-800 text-[8.5px] font-semibold">
                    {sk}
                  </span>
                ))}
              </div>
            </section>
          )}

          {hasItems(certifications) && (
            <section>
              <h2 className="text-[10px] font-bold uppercase tracking-[0.14em] pb-1 mb-1.5 border-b border-neutral-200" style={{ color: accentColor }}>
                Licenses &amp; Awards
              </h2>
              <ul className="space-y-1 text-[9px] text-neutral-700">
                {certifications.map((c, i) => (
                  <li key={c?.id || i}>• {formatCert(c)}</li>
                ))}
              </ul>
            </section>
          )}
        </aside>
      </div>
    </div>
  );
}

/**
 * 7. Bento Portfolio CV (PRO • ₹30)
 * Modern bento-box card layout on clean white A4 with rounded bordered cards for Summary, Tool Grid, Case Studies, and Experience.
 */
export function BentoPortfolioCV({ resume, accentColor, fontFamily, spacing }) {
  const {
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
    <div className={`a4-sheet ${fontClass} ${s.pagePad} text-neutral-900 bg-neutral-50/70 space-y-3`}>
      {/* Top Bento Row: Identity + QR/Contact */}
      <div className="grid grid-cols-12 gap-3">
        <div className="col-span-8 p-4 rounded-2xl bg-white border border-neutral-200/90">
          <span
            className="inline-block px-2 py-0.5 rounded-full text-[8.5px] font-bold uppercase tracking-wider mb-1.5"
            style={{ backgroundColor: hexToRgba(accentColor, 0.1), color: accentColor }}
          >
            {personal.jobTitle || 'Product & UI/UX Designer'}
          </span>
          <h1 className="text-[22px] font-extrabold tracking-tight text-neutral-950 leading-tight">
            {personal.fullName || 'Your Name'}
          </h1>
          {summary && <p className="text-[9.5px] text-neutral-600 mt-1.5 leading-relaxed">{summary}</p>}
        </div>

        <div className="col-span-4 p-3.5 rounded-2xl bg-white border border-neutral-200/90 flex flex-col justify-between">
          <div className="text-[8.5px] text-neutral-600 space-y-0.5">
            {personal.email && <div className="font-semibold text-neutral-900 truncate">{personal.email}</div>}
            {personal.phone && <div>{personal.phone}</div>}
            {personal.location && <div>{personal.location}</div>}
            {personal.website && <div style={{ color: accentColor }} className="font-bold truncate">{personal.website}</div>}
            {personal.behance && <div className="truncate">{personal.behance}</div>}
            {personal.figma && <div className="truncate">{personal.figma}</div>}
          </div>
          <div className="pt-2 flex justify-end">
            <QrBadge personal={personal} size={42} />
          </div>
        </div>
      </div>

      {/* Middle Bento Row: Featured Case Studies */}
      {hasItems(projects) && (
        <div className="p-3.5 rounded-2xl bg-white border border-neutral-200/90">
          <h2 className="text-[9.5px] font-extrabold uppercase tracking-[0.14em] mb-2" style={{ color: accentColor }}>
            Featured Case Studies
          </h2>
          <div className="grid grid-cols-2 gap-2.5">
            {projects.map((proj) => (
              <div key={proj.id} className="p-2.5 rounded-xl bg-neutral-50 border border-neutral-200/80">
                <div className="flex items-baseline justify-between gap-2">
                  <span className="text-[10.5px] font-bold text-neutral-950">{proj.name}</span>
                  {proj.typology && (
                    <span className="text-[8px] font-bold px-1.5 py-0.5 rounded-full bg-white border border-neutral-200 text-neutral-700">
                      {proj.typology}
                    </span>
                  )}
                </div>
                {proj.description && <p className="text-[9px] text-neutral-600 mt-1 leading-snug">{proj.description}</p>}
                {(proj.tools || proj.link) && (
                  <div className="mt-1.5 flex items-center justify-between text-[8px] font-mono text-neutral-500">
                    <span>{proj.tools || proj.tech}</span>
                    {proj.link && <span style={{ color: accentColor }}>{proj.link}</span>}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Lower Bento Row: Experience + Tools/Education */}
      <div className="grid grid-cols-12 gap-3">
        <div className="col-span-7 p-3.5 rounded-2xl bg-white border border-neutral-200/90">
          <h2 className="text-[9.5px] font-extrabold uppercase tracking-[0.14em] mb-2" style={{ color: accentColor }}>
            Experience
          </h2>
          <div className="space-y-2.5">
            {experience.map((exp) => (
              <div key={exp.id}>
                <div className="flex items-baseline justify-between gap-2">
                  <span className="text-[10.5px] font-bold text-neutral-950">{exp.role}</span>
                  <span className="text-[8px] text-neutral-400">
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
            <div className="p-3.5 rounded-2xl bg-white border border-neutral-200/90">
              <h2 className="text-[9.5px] font-extrabold uppercase tracking-[0.14em] mb-2" style={{ color: accentColor }}>
                Tools &amp; Craft
              </h2>
              <div className="grid grid-cols-2 gap-1.5">
                {skills.slice(0, 10).map((sk) => (
                  <div
                    key={sk}
                    className="px-2 py-1 rounded-lg bg-neutral-50 border border-neutral-200/70 text-[8.5px] font-semibold text-neutral-800 truncate"
                  >
                    {sk}
                  </div>
                ))}
              </div>
            </div>
          )}

          {hasItems(education) && (
            <div className="p-3.5 rounded-2xl bg-white border border-neutral-200/90">
              <h2 className="text-[9.5px] font-extrabold uppercase tracking-[0.14em] mb-1.5" style={{ color: accentColor }}>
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
    </div>
  );
}

/**
 * 8. Editorial Magazine Spread (PRO • ₹30)
 * High-fashion creative director layout: oversized serif name overlapping soft tinted block, bold italic pull-quote summary.
 */
export function EditorialMagazineSpread({ resume, accentColor, fontFamily, spacing }) {
  const {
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
      {/* Magazine Masthead */}
      <div className="relative pb-5 mb-5">
        <div
          className="h-20 w-[72%] rounded-xl"
          style={{ backgroundColor: hexToRgba(accentColor, 0.1) }}
        />
        <div className="relative -mt-14 pl-4 flex items-end justify-between gap-4">
          <div>
            <p className="text-[9px] font-bold uppercase tracking-[0.22em]" style={{ color: accentColor }}>
              {personal.jobTitle || 'Creative Director'}
            </p>
            <h1 className="font-resume-serif text-[30px] font-bold tracking-tight text-neutral-950 leading-none mt-1">
              {personal.fullName || 'Your Name'}
            </h1>
          </div>
          <QrBadge personal={personal} size={46} />
        </div>

        <div className="mt-3 pt-2 border-t border-neutral-200 flex flex-wrap gap-x-4 text-[9px] text-neutral-600">
          {personal.email && <span>{personal.email}</span>}
          {personal.phone && <span>{personal.phone}</span>}
          {personal.location && <span>{personal.location}</span>}
          {personal.website && <span className="font-semibold text-neutral-950">{personal.website}</span>}
          {personal.instagram && <span>{personal.instagram}</span>}
        </div>
      </div>

      {/* Pull-Quote Summary */}
      {summary && (
        <blockquote
          className="mb-5 pl-4 border-l-4 font-resume-serif italic text-[11px] text-neutral-800 leading-relaxed"
          style={{ borderColor: accentColor }}
        >
          “{summary}”
        </blockquote>
      )}

      {/* Multi-Column Editorial Spread */}
      <div className="grid grid-cols-12 gap-5">
        <div className="col-span-7 space-y-4">
          {hasItems(experience) && (
            <section>
              <h2 className="font-resume-serif text-[12px] font-bold uppercase tracking-wider mb-2" style={{ color: accentColor }}>
                Career Anthology
              </h2>
              <div className="space-y-3">
                {experience.map((exp) => (
                  <div key={exp.id}>
                    <div className="flex items-baseline justify-between">
                      <span className="text-[11px] font-bold text-neutral-950">{exp.role}</span>
                      <span className="text-[8.5px] italic text-neutral-500">
                        {exp.startDate} – {exp.current ? 'Present' : exp.endDate}
                      </span>
                    </div>
                    <div className="text-[9.5px] font-semibold text-neutral-600">{exp.company}</div>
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
        </div>

        <div className="col-span-5 space-y-4">
          {hasItems(projects) && (
            <section>
              <h2 className="font-resume-serif text-[12px] font-bold uppercase tracking-wider mb-2" style={{ color: accentColor }}>
                Featured Commissions
              </h2>
              <div className="space-y-2">
                {projects.map((proj) => (
                  <div key={proj.id} className="pb-2 border-b border-neutral-100">
                    <div className="text-[10px] font-bold text-neutral-950">{proj.name}</div>
                    {proj.description && <p className="text-[9px] text-neutral-600 mt-0.5">{proj.description}</p>}
                  </div>
                ))}
              </div>
            </section>
          )}

          {hasItems(education) && (
            <section>
              <h2 className="font-resume-serif text-[12px] font-bold uppercase tracking-wider mb-1.5" style={{ color: accentColor }}>
                Education
              </h2>
              <div className="space-y-1.5">
                {education.map((edu) => (
                  <div key={edu.id}>
                    <div className="text-[10px] font-bold">{edu.degree}</div>
                    <div className="text-[9px] text-neutral-600">{edu.school}</div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {hasItems(skills) && (
            <section>
              <h2 className="font-resume-serif text-[12px] font-bold uppercase tracking-wider mb-1.5" style={{ color: accentColor }}>
                Disciplines
              </h2>
              <p className="text-[9.5px] text-neutral-700 leading-relaxed">{skills.join(' • ')}</p>
            </section>
          )}
        </div>
      </div>
    </div>
  );
}

/**
 * 9. Elevation Timeline Photo (PRO • ₹30)
 * Offset square portrait top-right, vertical elevation timeline with Typology & Area tags per project, Awards/Languages footer band.
 */
export function ElevationTimelinePhoto({ resume, accentColor, fontFamily, spacing }) {
  const {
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
        {/* Offset Portrait Top-Right Header */}
        <header className="flex items-start justify-between gap-4 pb-4 mb-4 border-b-2" style={{ borderColor: accentColor }}>
          <div className="space-y-1">
            {personal.registrationNo && (
              <span className="text-[8.5px] font-mono font-bold uppercase tracking-widest" style={{ color: accentColor }}>
                {personal.registrationNo}
              </span>
            )}
            <h1 className="text-[24px] font-extrabold tracking-tight text-neutral-950">
              {personal.fullName || 'Your Name'}
            </h1>
            {personal.jobTitle && (
              <p className="text-[11.5px] font-semibold text-neutral-700">{personal.jobTitle}</p>
            )}
            <div className="pt-1 flex flex-wrap gap-x-3 gap-y-0.5 text-[9px] text-neutral-600">
              {personal.email && <span>{personal.email}</span>}
              {personal.phone && <span>{personal.phone}</span>}
              {personal.location && <span>{personal.location}</span>}
              {personal.website && <span className="font-semibold text-neutral-900">{personal.website}</span>}
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <QrBadge personal={personal} size={44} />
            <ProfileAvatar
              personal={personal}
              accentColor={accentColor}
              defaultShape="square"
              sizeClass="w-18 h-18"
              className="border-2 shadow-sm"
              style={{ borderColor: accentColor }}
            />
          </div>
        </header>

        {summary && <p className={`${s.bodyText} text-neutral-700 mb-4 leading-relaxed`}>{summary}</p>}

        {/* Vertical Elevation Timeline */}
        <div className="grid grid-cols-12 gap-5">
          <div className="col-span-8 space-y-4 border-l-2 pl-4 ml-1" style={{ borderColor: hexToRgba(accentColor, 0.35) }}>
            {hasItems(experience) && (
              <section>
                <h2 className="text-[10px] font-extrabold uppercase tracking-[0.15em] mb-2" style={{ color: accentColor }}>
                  Architectural Practice
                </h2>
                <div className="space-y-2.5">
                  {experience.map((exp) => (
                    <div key={exp.id} className="relative">
                      <span
                        className="absolute -left-[21px] top-1.5 w-2 h-2 rounded-full"
                        style={{ backgroundColor: accentColor }}
                      />
                      <div className="flex items-baseline justify-between gap-2">
                        <span className="text-[10.5px] font-bold text-neutral-950">{exp.role}</span>
                        <span className="text-[8.5px] font-mono text-neutral-500">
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

            {hasItems(projects) && (
              <section>
                <h2 className="text-[10px] font-extrabold uppercase tracking-[0.15em] mb-2" style={{ color: accentColor }}>
                  Project Elevations
                </h2>
                <div className="space-y-2">
                  {projects.map((proj) => (
                    <div key={proj.id} className="relative">
                      <span
                        className="absolute -left-[21px] top-1.5 w-2 h-2 rounded-full"
                        style={{ backgroundColor: accentColor }}
                      />
                      <div className="flex items-baseline justify-between gap-2">
                        <span className="text-[10.5px] font-bold text-neutral-950">{proj.name}</span>
                        <div className="flex gap-1">
                          {proj.typology && (
                            <span className="px-1.5 py-0.5 rounded text-[8px] font-bold bg-neutral-100 text-neutral-800">
                              {proj.typology}
                            </span>
                          )}
                          {proj.area && (
                            <span
                              className="px-1.5 py-0.5 rounded text-[8px] font-mono font-bold text-white"
                              style={{ backgroundColor: accentColor }}
                            >
                              {proj.area}
                            </span>
                          )}
                        </div>
                      </div>
                      {proj.description && <p className="text-[9px] text-neutral-600 mt-0.5">{proj.description}</p>}
                    </div>
                  ))}
                </div>
              </section>
            )}
          </div>

          <aside className="col-span-4 space-y-4">
            {hasItems(education) && (
              <section>
                <h2 className="text-[10px] font-extrabold uppercase tracking-[0.15em] mb-2" style={{ color: accentColor }}>
                  Education
                </h2>
                <div className="space-y-2">
                  {education.map((edu) => (
                    <div key={edu.id}>
                      <div className="text-[10px] font-bold text-neutral-900">{edu.degree}</div>
                      <div className="text-[9px] text-neutral-600">{edu.school}</div>
                      <div className="text-[8.5px] font-mono text-neutral-400">{edu.endDate || edu.startDate}</div>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {hasItems(skills) && (
              <section>
                <h2 className="text-[10px] font-extrabold uppercase tracking-[0.15em] mb-2" style={{ color: accentColor }}>
                  Tools &amp; BIM
                </h2>
                <div className="flex flex-wrap gap-1">
                  {skills.map((sk) => (
                    <span
                      key={sk}
                      className="px-2 py-0.5 rounded text-[8.5px] font-semibold border border-neutral-200 text-neutral-800"
                    >
                      {sk}
                    </span>
                  ))}
                </div>
              </section>
            )}
          </aside>
        </div>
      </div>

      {/* Awards & Languages Footer Band */}
      {(hasItems(certifications) || hasItems(languages)) && (
        <footer
          className="mt-4 px-3.5 py-2 rounded-lg flex flex-wrap items-center justify-between gap-2 text-[8.5px]"
          style={{ backgroundColor: hexToRgba(accentColor, 0.08) }}
        >
          {hasItems(certifications) && (
            <div>
              <span className="font-bold uppercase tracking-wider mr-1.5" style={{ color: accentColor }}>
                Awards &amp; Licenses:
              </span>
              <span className="text-neutral-800">{certifications.map(formatCert).filter(Boolean).join(' · ')}</span>
            </div>
          )}
          {hasItems(languages) && (
            <div>
              <span className="font-bold uppercase tracking-wider mr-1.5" style={{ color: accentColor }}>
                Languages:
              </span>
              <span className="text-neutral-800">{languages.join(' · ')}</span>
            </div>
          )}
        </footer>
      )}
    </div>
  );
}

/**
 * 10. Obsidian & Amber Studio (PRO • ₹30)
 * Matte black 32% left sidebar with circular photo ring, SVG circular proficiency rings for Design/CAD tools,
 * optional Portfolio QR code at bottom of sidebar, crisp white 68% right column with warm orange accents.
 */
export function ObsidianAmberStudio({ resume, accentColor, fontFamily, spacing }) {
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

  const ringTools = (skills || []).slice(0, 6);
  const extraSkills = (skills || []).slice(6);

  return (
    <div className={`a4-sheet ${fontClass} text-neutral-900 bg-white flex`}>
      {/* Matte Black 32% Sidebar */}
      <aside className="w-[32%] shrink-0 bg-[#0b0b0d] text-white px-[7mm] py-[10mm] flex flex-col justify-between">
        <div className="space-y-4">
          <div className="flex flex-col items-center text-center">
            <ProfileAvatar
              personal={personal}
              accentColor={accentColor}
              defaultShape="circle"
              sizeClass="w-22 h-22"
              className="ring-3 mb-2.5 bg-neutral-900 text-white"
              style={{ borderColor: accentColor, boxShadow: `0 0 0 3px ${accentColor}` }}
            />
            <h1 className="text-[16px] font-extrabold tracking-tight text-white leading-tight">
              {personal.fullName || 'Your Name'}
            </h1>
            {personal.jobTitle && (
              <p className="text-[9.5px] font-semibold uppercase tracking-wider mt-1" style={{ color: accentColor }}>
                {personal.jobTitle}
              </p>
            )}
          </div>

          {/* Contact */}
          <div className="space-y-1 text-[8.5px] text-neutral-300 border-t border-white/10 pt-3">
            <div className="text-[8px] font-bold uppercase tracking-[0.16em] text-neutral-500 mb-1">Contact</div>
            {personal.email && <div className="break-all">{personal.email}</div>}
            {personal.phone && <div>{personal.phone}</div>}
            {personal.location && <div>{personal.location}</div>}
            {personal.website && <div className="font-semibold text-white">{personal.website}</div>}
            {personal.behance && <div>{personal.behance}</div>}
            {personal.figma && <div>{personal.figma}</div>}
            {personal.registrationNo && <div className="font-mono text-amber-300">{personal.registrationNo}</div>}
          </div>

          {/* SVG Circular Proficiency Rings for Design/CAD Tools */}
          {ringTools.length > 0 && (
            <div className="border-t border-white/10 pt-3">
              <div className="text-[8px] font-bold uppercase tracking-[0.16em] text-neutral-500 mb-2">
                Studio Stack
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                {ringTools.map((tool, idx) => {
                  const pct = [95, 92, 88, 86, 84, 80][idx % 6];
                  const r = 13;
                  const circ = 2 * Math.PI * r;
                  const offset = circ - (pct / 100) * circ;
                  return (
                    <div key={tool} className="flex items-center gap-1.5">
                      <svg className="w-8 h-8 shrink-0 -rotate-90" viewBox="0 0 34 34">
                        <circle cx="17" cy="17" r={r} fill="none" stroke="rgba(255,255,255,0.12)" strokeWidth="3" />
                        <circle
                          cx="17"
                          cy="17"
                          r={r}
                          fill="none"
                          stroke={accentColor}
                          strokeWidth="3"
                          strokeDasharray={circ}
                          strokeDashoffset={offset}
                          strokeLinecap="round"
                        />
                      </svg>
                      <span className="text-[8.5px] font-semibold text-neutral-200 leading-tight truncate">{tool}</span>
                    </div>
                  );
                })}
              </div>
              {extraSkills.length > 0 && (
                <p className="mt-2 text-[8px] text-neutral-400 leading-relaxed">{extraSkills.join(' · ')}</p>
              )}
            </div>
          )}
        </div>

        {/* Bottom Portfolio QR Code */}
        <div className="pt-3 border-t border-white/10 flex items-center justify-center">
          <QrBadge personal={personal} size={52} light />
        </div>
      </aside>

      {/* Crisp White 68% Right Column */}
      <main className="flex-1 px-[9mm] py-[10mm] space-y-4">
        {summary && (
          <section>
            <h2 className="text-[10px] font-extrabold uppercase tracking-[0.16em] mb-1.5" style={{ color: accentColor }}>
              Profile
            </h2>
            <p className={`${s.bodyText} text-neutral-700 leading-relaxed`}>{summary}</p>
          </section>
        )}

        {hasItems(experience) && (
          <section>
            <h2 className="text-[10px] font-extrabold uppercase tracking-[0.16em] pb-1 mb-2 border-b border-neutral-200" style={{ color: accentColor }}>
              Experience
            </h2>
            <div className="space-y-2.5">
              {experience.map((exp) => (
                <div key={exp.id}>
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="text-[11px] font-bold text-neutral-950">{exp.role}</span>
                    <span className="text-[8.5px] font-mono text-neutral-500">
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
            <h2 className="text-[10px] font-extrabold uppercase tracking-[0.16em] pb-1 mb-2 border-b border-neutral-200" style={{ color: accentColor }}>
              Featured Portfolio Works
            </h2>
            <div className="space-y-2">
              {projects.map((proj) => (
                <div key={proj.id} className="border-l-2 pl-2.5" style={{ borderColor: accentColor }}>
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="text-[10.5px] font-bold text-neutral-950">{proj.name}</span>
                    <span className="text-[8px] font-mono text-neutral-500">
                      {[proj.typology, proj.area].filter(Boolean).join(' • ')}
                    </span>
                  </div>
                  {proj.description && <p className="text-[9px] text-neutral-600 mt-0.5">{proj.description}</p>}
                </div>
              ))}
            </div>
          </section>
        )}

        <div className="grid grid-cols-2 gap-4">
          {hasItems(education) && (
            <section>
              <h2 className="text-[10px] font-extrabold uppercase tracking-[0.16em] pb-1 mb-1.5 border-b border-neutral-200" style={{ color: accentColor }}>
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

          {hasItems(certifications) && (
            <section>
              <h2 className="text-[10px] font-extrabold uppercase tracking-[0.16em] pb-1 mb-1.5 border-b border-neutral-200" style={{ color: accentColor }}>
                Certifications
              </h2>
              <ul className="space-y-0.5 text-[8.5px] text-neutral-700">
                {certifications.map((c, i) => (
                  <li key={c?.id || i}>• {formatCert(c)}</li>
                ))}
              </ul>
            </section>
          )}
        </div>
      </main>
    </div>
  );
}
