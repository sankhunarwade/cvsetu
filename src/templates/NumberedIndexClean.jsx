import { getContactItems, getFontClass, getInitials, getSpacingTokens, hasItems, hexToRgba } from './templateHelpers';

function Row({ num, label, accentColor, children }) {
  return (
    <div className="grid grid-cols-12 gap-3 py-2.5 border-b border-slate-200/90 last:border-b-0">
      <div className="col-span-3">
        <div className="text-[13px] font-extrabold leading-none" style={{ color: accentColor }}>
          {num}
        </div>
        <div className="text-[8.5px] font-bold uppercase tracking-wider text-slate-700 mt-0.5">{label}</div>
      </div>
      <div className="col-span-9">{children}</div>
    </div>
  );
}

/**
 * Image 1: Numbered Index Clean
 * Square monogram badge, bold two-tone name, and 01-08 numbered left index labels.
 */
export default function NumberedIndexClean({ resume, accentColor, fontFamily, spacing }) {
  const { personal, summary, experience, education, projects, skills, certifications, languages, customSection } = resume;
  const s = getSpacingTokens(spacing);
  const fontClass = getFontClass(fontFamily);
  const contacts = getContactItems(personal);
  const initials = getInitials(personal.fullName);

  const nameParts = (personal.fullName || 'Your Name').trim().split(/\s+/);
  const firstName = nameParts[0] || '';
  const restName = nameParts.slice(1).join(' ');

  const rows = [];
  if (summary?.trim()) {
    rows.push({
      key: 'profile',
      label: 'Profile',
      content: <p className={`${s.bodyText} text-slate-700`}>{summary}</p>,
    });
  }
  if (hasItems(experience)) {
    rows.push({
      key: 'experience',
      label: 'Experience',
      content: (
        <div className={s.itemGap}>
          {experience.map((exp) => (
            <div key={exp.id} className="print-avoid-break">
              <div className="flex items-baseline justify-between gap-2">
                <h3 className="text-[11px] font-bold text-slate-950">{exp.role}</h3>
                <span className="text-[9px] font-semibold whitespace-nowrap" style={{ color: accentColor }}>
                  {[exp.startDate, exp.current ? 'Present' : exp.endDate].filter(Boolean).join(' – ')}
                </span>
              </div>
              <p className="text-[9.5px] text-slate-500">
                {[exp.company, exp.location].filter(Boolean).join(' — ')}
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
      ),
    });
  }
  if (hasItems(education)) {
    rows.push({
      key: 'education',
      label: 'Education',
      content: (
        <div className="space-y-1.5">
          {education.map((edu) => (
            <div key={edu.id} className="flex items-baseline justify-between gap-2">
              <div>
                <h3 className="text-[10.5px] font-bold text-slate-950">{edu.degree}</h3>
                <p className="text-[9.5px] text-slate-500">{edu.school}</p>
              </div>
              <span className="text-[9px] font-semibold" style={{ color: accentColor }}>
                {[edu.startDate, edu.endDate].filter(Boolean).join(' – ')}
              </span>
            </div>
          ))}
        </div>
      ),
    });
  }
  if (hasItems(skills)) {
    rows.push({
      key: 'skills',
      label: 'Skills',
      content: (
        <div className="flex flex-wrap gap-1.5">
          {skills.map((sk, i) => (
            <span
              key={i}
              className="px-2.5 py-0.5 rounded-full text-[9px] font-medium border"
              style={{ borderColor: hexToRgba(accentColor, 0.35), color: '#1e293b' }}
            >
              {sk}
            </span>
          ))}
        </div>
      ),
    });
  }
  if (hasItems(projects)) {
    rows.push({
      key: 'projects',
      label: 'Projects',
      content: (
        <div className="space-y-1.5">
          {projects.map((p) => (
            <div key={p.id}>
              <span className="text-[10px] font-bold text-slate-900">{p.name}</span>
              {p.description && <p className={`${s.bodyText} text-slate-700`}>{p.description}</p>}
            </div>
          ))}
        </div>
      ),
    });
  }
  if (hasItems(certifications)) {
    rows.push({
      key: 'certifications',
      label: 'Certifications',
      content: (
        <div className={`${s.bodyText} text-slate-700 space-y-0.5`}>
          {certifications.map((c) => (
            <p key={c.id}>
              • {c.name} {c.year ? `(${c.year})` : ''}
            </p>
          ))}
        </div>
      ),
    });
  }
  if (hasItems(languages)) {
    rows.push({
      key: 'languages',
      label: 'Languages',
      content: (
        <div className="flex flex-wrap gap-1.5">
          {languages.map((l, i) => (
            <span
              key={i}
              className="px-2.5 py-0.5 rounded-full text-[9px] font-medium border"
              style={{ borderColor: hexToRgba(accentColor, 0.35) }}
            >
              {l}
            </span>
          ))}
        </div>
      ),
    });
  }
  if (personal.website || personal.linkedin || personal.github || hasItems(customSection?.items)) {
    rows.push({
      key: 'links',
      label: 'Links',
      content: (
        <div className="flex flex-wrap gap-3 text-[9px] text-slate-700">
          {[personal.website, personal.linkedin, personal.github].filter(Boolean).map((lnk, i) => (
            <span key={i} className="font-semibold" style={{ color: accentColor }}>
              {lnk}
            </span>
          ))}
          {customSection?.items?.map((item) => (
            <span key={item.id}>{item.title}</span>
          ))}
        </div>
      ),
    });
  }

  return (
    <div className={`a4-sheet ${s.pagePad} ${fontClass} text-slate-900`}>
      <header className="flex items-center gap-4 pb-3.5 mb-1 border-b-2 border-slate-900">
        <div
          className="w-14 h-14 shrink-0 flex items-center justify-center text-white font-extrabold text-[19px] tracking-wider"
          style={{ backgroundColor: accentColor }}
        >
          {initials}
        </div>
        <div className="min-w-0 flex-1">
          <h1 className="text-[23px] font-normal tracking-tight text-slate-950 leading-none">
            {firstName}{' '}
            <span className="font-extrabold" style={{ color: accentColor }}>
              {restName}
            </span>
          </h1>
          {personal.jobTitle && (
            <p className="text-[9.5px] font-extrabold uppercase tracking-[0.14em] text-slate-800 mt-1">
              {personal.jobTitle}
            </p>
          )}
          {contacts.length > 0 && (
            <p className="text-[9px] text-slate-500 mt-1">
              {contacts.slice(0, 3).map((c) => c.label).join('  /  ')}
            </p>
          )}
        </div>
      </header>

      <div>
        {rows.map((r, i) => (
          <Row
            key={r.key}
            num={String(i + 1).padStart(2, '0')}
            label={r.label}
            accentColor={accentColor}
          >
            {r.content}
          </Row>
        ))}
      </div>
    </div>
  );
}
