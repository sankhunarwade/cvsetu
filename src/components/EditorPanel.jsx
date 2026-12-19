import { useRef, useState } from 'react';
import { AnimatePresence, motion, Reorder } from 'framer-motion';
import {
  Award,
  BadgeCheck,
  Briefcase,
  Camera,
  ChevronDown,
  Code,
  Compass,
  Copy,
  FileText,
  FolderGit2,
  GraduationCap,
  GripVertical,
  Layers,
  Music,
  PenTool,
  Plane,
  Plus,
  QrCode,
  SlidersHorizontal,
  Sparkles,
  Trash2,
  User,
  Wrench,
  X,
} from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { ACTION_VERBS } from '../data/resumeData';
import { calculateCompletion, uid } from '../utils/storage';

const INPUT_CLASS =
  'w-full px-3 py-2 rounded-xl text-sm bg-neutral-50 dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 text-neutral-900 dark:text-neutral-100 placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-orange-500/30 focus:border-orange-500 transition-all';

const LABEL_CLASS = 'block text-xs font-semibold text-neutral-600 dark:text-neutral-400 mb-1';

function AccordionSection({ id, title, icon: Icon, badge, isOpen, onToggle, children }) {
  return (
    <div className="rounded-2xl bg-white dark:bg-[#1e1714]/85 dark:backdrop-blur-md border border-neutral-200/90 dark:border-orange-950/60 overflow-hidden shadow-xs">
      <button
        type="button"
        onClick={() => onToggle(id)}
        className="w-full px-4 py-3.5 flex items-center justify-between gap-3 text-left hover:bg-neutral-50/70 dark:hover:bg-neutral-800/40 transition-colors cursor-pointer"
      >
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-orange-50 dark:bg-orange-950/60 text-orange-600 dark:text-orange-400 flex items-center justify-center">
            <Icon className="w-4 h-4" />
          </div>
          <span className="font-display font-bold text-sm text-neutral-900 dark:text-white">{title}</span>
          {badge !== undefined && badge !== null && (
            <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-neutral-100 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-300">
              {badge}
            </span>
          )}
        </div>
        <ChevronDown
          className={`w-4 h-4 text-neutral-400 transition-transform duration-200 ${
            isOpen ? 'rotate-180 text-orange-500' : ''
          }`}
        />
      </button>

      <AnimatePresence initial={false}>
        {isOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden"
          >
            <div className="px-4 pb-4 pt-1 border-t border-slate-100 dark:border-slate-800/80 space-y-3">
              {children}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function EditorPanel({ resume, onChange, onScroll }) {
  const [openSections, setOpenSections] = useState({
    personal: true,
    summary: false,
    experience: true,
    education: false,
    projects: false,
    skills: false,
    certifications: false,
    custom: false,
  });
  const [skillInput, setSkillInput] = useState('');
  const [langInput, setLangInput] = useState('');
  const [interestInput, setInterestInput] = useState('');
  const [interestIcon, setInterestIcon] = useState('Camera');
  const [showSkillRatings, setShowSkillRatings] = useState(false);
  const [showStudioFields, setShowStudioFields] = useState(false);
  const photoInputRef = useRef(null);

  const skillRatings = resume.skillRatings || {};
  const languageRatings = resume.languageRatings || {};
  const interests = resume.interests || [];

  const updateSkillRating = (skill, val) => {
    onChange({
      ...resume,
      skillRatings: { ...skillRatings, [skill]: Number(val) },
    });
  };

  const updateLanguageRating = (lang, level) => {
    onChange({
      ...resume,
      languageRatings: { ...languageRatings, [lang]: level },
    });
  };

  const addInterest = () => {
    const trimmed = interestInput.trim();
    if (!trimmed) return;
    onChange({
      ...resume,
      interests: [...interests, { name: trimmed, icon: interestIcon }],
    });
    setInterestInput('');
  };

  const experienceMode = resume.meta?.experienceMode || 'experienced';
  const metrics = resume.meta?.metrics || { years: '', projects: '', builtArea: '' };

  const updateMeta = (patch) => {
    onChange({
      ...resume,
      meta: { ...(resume.meta || {}), ...patch },
    });
  };

  const { percent } = calculateCompletion(resume);

  const toggleSection = (id) => {
    setOpenSections((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const updatePersonal = (field, value) => {
    onChange({
      ...resume,
      personal: { ...resume.personal, [field]: value },
    });
  };

  const photo = resume.personal.photo || {
    dataUrl: '',
    enabled: true,
    shape: 'circle',
    zoom: 1,
    offsetY: 50,
  };

  const updatePhoto = (patch) => {
    updatePersonal('photo', { ...photo, ...patch });
  };

  const handlePhotoUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const maxDim = 420;
        const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        const compressed = canvas.toDataURL('image/jpeg', 0.88);
        updatePhoto({ dataUrl: compressed, enabled: true });
      };
      img.src = String(reader.result || '');
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  // Generic list helpers
  const updateList = (key, newList) => {
    onChange({ ...resume, [key]: newList });
  };

  const duplicateItem = (key, item, prefix) => {
    const copy = { ...structuredClone(item), id: uid(prefix) };
    const idx = resume[key].findIndex((x) => x.id === item.id);
    const next = [...resume[key]];
    next.splice(idx + 1, 0, copy);
    updateList(key, next);
  };

  const deleteItem = (key, id) => {
    updateList(
      key,
      resume[key].filter((x) => x.id !== id)
    );
  };

  const updateItemField = (key, id, field, value) => {
    updateList(
      key,
      resume[key].map((x) => (x.id === id ? { ...x, [field]: value } : x))
    );
  };

  // Experience helpers
  const addExperience = () => {
    updateList('experience', [
      ...resume.experience,
      {
        id: uid('exp'),
        role: '',
        company: '',
        location: '',
        startDate: '',
        endDate: '',
        current: false,
        bullets: [''],
      },
    ]);
  };

  const updateBullet = (expId, bIdx, value) => {
    updateList(
      'experience',
      resume.experience.map((exp) => {
        if (exp.id !== expId) return exp;
        const bullets = [...(exp.bullets || [])];
        bullets[bIdx] = value;
        return { ...exp, bullets };
      })
    );
  };

  const addBullet = (expId, initialText = '') => {
    updateList(
      'experience',
      resume.experience.map((exp) =>
        exp.id === expId ? { ...exp, bullets: [...(exp.bullets || []), initialText] } : exp
      )
    );
  };

  const removeBullet = (expId, bIdx) => {
    updateList(
      'experience',
      resume.experience.map((exp) => {
        if (exp.id !== expId) return exp;
        const bullets = exp.bullets.filter((_, i) => i !== bIdx);
        return { ...exp, bullets: bullets.length ? bullets : [''] };
      })
    );
  };

  const applyActionVerb = (expId, verb) => {
    const exp = resume.experience.find((e) => e.id === expId);
    if (!exp) return;
    const bullets = [...(exp.bullets || [])];
    const lastIdx = bullets.length - 1;
    if (lastIdx >= 0 && !bullets[lastIdx].trim()) {
      bullets[lastIdx] = `${verb} `;
      updateItemField('experience', expId, 'bullets', bullets);
    } else {
      addBullet(expId, `${verb} `);
    }
  };

  // Tag input helper
  const handleAddTag = (field, value, setInput) => {
    const trimmed = value.replace(/,$/, '').trim();
    if (!trimmed) return;
    if (!resume[field].includes(trimmed)) {
      onChange({ ...resume, [field]: [...resume[field], trimmed] });
    }
    setInput('');
  };

  return (
    <div
      onScroll={(e) => onScroll?.(e.currentTarget.scrollTop)}
      className="no-print w-full lg:w-[460px] xl:w-[500px] shrink-0 h-full overflow-y-auto bg-neutral-50 dark:bg-black/25 border-r border-neutral-200 dark:border-orange-950/50 p-4 pb-24 lg:pb-8 space-y-3"
    >
      {/* Completion Progress Bar */}
      <div className="p-4 rounded-2xl bg-white dark:bg-[#1e1714]/85 dark:backdrop-blur-md border border-neutral-200/90 dark:border-orange-950/60 shadow-xs">
        <div className="flex items-center justify-between text-xs font-semibold mb-2">
          <span className="text-neutral-700 dark:text-neutral-300">Resume Completeness</span>
          <span className="text-orange-600 dark:text-orange-400">{percent}%</span>
        </div>
        <div className="w-full h-2 rounded-full bg-neutral-100 dark:bg-neutral-800 overflow-hidden">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${percent}%` }}
            transition={{ duration: 0.4, ease: 'easeOut' }}
            className="h-full rounded-full bg-gradient-to-r from-orange-600 to-amber-500"
          />
        </div>
      </div>

      {/* Fresher vs Experienced Mode Toggle */}
      <div className="p-3.5 rounded-2xl bg-white dark:bg-[#1e1714]/85 dark:backdrop-blur-md border border-neutral-200/90 dark:border-orange-950/60 shadow-xs space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-bold text-neutral-800 dark:text-neutral-200 flex items-center gap-1.5">
            <Compass className="w-3.5 h-3.5 text-orange-500" />
            Career Focus Mode
          </span>
          <div className="inline-flex rounded-lg p-0.5 bg-neutral-100 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800">
            {[
              { id: 'experienced', label: 'Experienced' },
              { id: 'fresher', label: 'Fresher' },
            ].map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => updateMeta({ experienceMode: m.id })}
                className={`px-2.5 py-1 rounded-md text-[11px] font-semibold transition-all cursor-pointer ${
                  experienceMode === m.id
                    ? 'bg-gradient-to-r from-orange-600 to-orange-500 text-white shadow-xs'
                    : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white'
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>
        </div>

        {experienceMode === 'fresher' ? (
          <div>
            <label className={LABEL_CLASS}>Academic Thesis / Capstone Highlight</label>
            <input
              type="text"
              value={resume.meta?.thesisTitle || ''}
              onChange={(e) => updateMeta({ thesisTitle: e.target.value })}
              placeholder="e.g. Modular Parametric Timber Pavilion — Spatial Study"
              className={INPUT_CLASS}
            />
          </div>
        ) : (
          <div className="grid grid-cols-3 gap-2">
            <div>
              <label className={LABEL_CLASS}>Experience</label>
              <input
                type="text"
                value={metrics.years}
                onChange={(e) => updateMeta({ metrics: { ...metrics, years: e.target.value } })}
                placeholder="7+ Yrs"
                className={INPUT_CLASS}
              />
            </div>
            <div>
              <label className={LABEL_CLASS}>Projects</label>
              <input
                type="text"
                value={metrics.projects}
                onChange={(e) => updateMeta({ metrics: { ...metrics, projects: e.target.value } })}
                placeholder="24+ Built"
                className={INPUT_CLASS}
              />
            </div>
            <div>
              <label className={LABEL_CLASS}>Built Area</label>
              <input
                type="text"
                value={metrics.builtArea}
                onChange={(e) => updateMeta({ metrics: { ...metrics, builtArea: e.target.value } })}
                placeholder="180K Sq.Ft"
                className={INPUT_CLASS}
              />
            </div>
          </div>
        )}
      </div>

      {/* 1. Personal Info */}
      <AccordionSection
        id="personal"
        title="Personal Info"
        icon={User}
        isOpen={openSections.personal}
        onToggle={toggleSection}
      >
        {/* Profile Photo (Optional) */}
        <div className="mt-2 p-3 rounded-xl bg-neutral-50 dark:bg-neutral-950/70 border border-neutral-200/80 dark:border-orange-950/50 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-neutral-700 dark:text-neutral-200 flex items-center gap-1.5">
              <Camera className="w-3.5 h-3.5 text-orange-500" />
              Profile Photo (Optional)
            </span>
            {photo.dataUrl && (
              <label className="inline-flex items-center gap-1.5 text-[11px] font-medium text-neutral-600 dark:text-neutral-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={photo.enabled !== false}
                  onChange={(e) => updatePhoto({ enabled: e.target.checked })}
                  className="rounded border-neutral-300 text-orange-600 focus:ring-orange-500"
                />
                Show on photo templates
              </label>
            )}
          </div>

          <div className="flex items-center gap-3">
            <div
              className={`w-14 h-14 shrink-0 overflow-hidden bg-neutral-200 dark:bg-neutral-800 border border-neutral-300 dark:border-neutral-700 flex items-center justify-center ${
                photo.shape === 'circle'
                  ? 'rounded-full'
                  : photo.shape === 'rounded'
                  ? 'rounded-xl'
                  : 'rounded-none'
              }`}
            >
              {photo.dataUrl ? (
                <img
                  src={photo.dataUrl}
                  alt="Profile preview"
                  className="w-full h-full object-cover"
                  style={{
                    objectPosition: `50% ${photo.offsetY ?? 50}%`,
                    transform: `scale(${photo.zoom ?? 1})`,
                  }}
                />
              ) : (
                <User className="w-6 h-6 text-neutral-400" />
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => photoInputRef.current?.click()}
                className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-orange-600 hover:bg-orange-500 text-white transition-colors cursor-pointer"
              >
                {photo.dataUrl ? 'Change Photo' : 'Upload Photo'}
              </button>
              {photo.dataUrl && (
                <button
                  type="button"
                  onClick={() => updatePhoto({ dataUrl: '' })}
                  className="px-2.5 py-1.5 rounded-lg text-xs font-semibold text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors cursor-pointer"
                >
                  Remove
                </button>
              )}
              <input
                ref={photoInputRef}
                type="file"
                accept="image/*"
                onChange={handlePhotoUpload}
                className="hidden"
              />
              <p className="w-full text-[11px] text-neutral-500 dark:text-neutral-400">
                Stored locally in browser. Used on Photo templates.
              </p>
            </div>
          </div>

          {photo.dataUrl && (
            <div className="pt-2 border-t border-neutral-200/70 dark:border-neutral-800 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-semibold text-neutral-500 dark:text-neutral-400">Shape</span>
                <div className="flex items-center gap-1">
                  {[
                    { id: 'circle', label: 'Circle' },
                    { id: 'rounded', label: 'Rounded' },
                    { id: 'square', label: 'Square' },
                  ].map((sh) => (
                    <button
                      key={sh.id}
                      type="button"
                      onClick={() => updatePhoto({ shape: sh.id })}
                      className={`px-2 py-0.5 rounded text-[11px] font-semibold cursor-pointer transition-colors ${
                        (photo.shape || 'circle') === sh.id
                          ? 'bg-orange-600 text-white'
                          : 'bg-neutral-200/70 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-300'
                      }`}
                    >
                      {sh.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <div className="flex justify-between text-[11px] text-neutral-500 dark:text-neutral-400 mb-1">
                    <span>Zoom</span>
                    <span>{Number(photo.zoom ?? 1).toFixed(2)}x</span>
                  </div>
                  <input
                    type="range"
                    min="1"
                    max="2"
                    step="0.05"
                    value={photo.zoom ?? 1}
                    onChange={(e) => updatePhoto({ zoom: parseFloat(e.target.value) })}
                    className="w-full accent-orange-600 cursor-pointer"
                  />
                </div>
                <div>
                  <div className="flex justify-between text-[11px] text-neutral-500 dark:text-neutral-400 mb-1">
                    <span>Position Y</span>
                    <span>{photo.offsetY ?? 50}%</span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="100"
                    step="2"
                    value={photo.offsetY ?? 50}
                    onChange={(e) => updatePhoto({ offsetY: parseInt(e.target.value, 10) })}
                    className="w-full accent-orange-600 cursor-pointer"
                  />
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
          <div>
            <label className={LABEL_CLASS}>Full Name</label>
            <input
              type="text"
              value={resume.personal.fullName}
              onChange={(e) => updatePersonal('fullName', e.target.value)}
              placeholder="Elena Vance"
              className={INPUT_CLASS}
            />
          </div>
          <div>
            <label className={LABEL_CLASS}>Target Job Title</label>
            <input
              type="text"
              value={resume.personal.jobTitle}
              onChange={(e) => updatePersonal('jobTitle', e.target.value)}
              placeholder="Senior Full-Stack Engineer"
              className={INPUT_CLASS}
            />
          </div>
          <div>
            <label className={LABEL_CLASS}>Email</label>
            <input
              type="email"
              value={resume.personal.email}
              onChange={(e) => updatePersonal('email', e.target.value)}
              placeholder="elena@example.com"
              className={INPUT_CLASS}
            />
          </div>
          <div>
            <label className={LABEL_CLASS}>Phone</label>
            <input
              type="text"
              value={resume.personal.phone}
              onChange={(e) => updatePersonal('phone', e.target.value)}
              placeholder="+1 (415) 890-4312"
              className={INPUT_CLASS}
            />
          </div>
          <div>
            <label className={LABEL_CLASS}>Location</label>
            <input
              type="text"
              value={resume.personal.location}
              onChange={(e) => updatePersonal('location', e.target.value)}
              placeholder="San Francisco, CA"
              className={INPUT_CLASS}
            />
          </div>
          <div>
            <label className={LABEL_CLASS}>Portfolio / Website</label>
            <input
              type="text"
              value={resume.personal.website}
              onChange={(e) => updatePersonal('website', e.target.value)}
              placeholder="elenavance.dev"
              className={INPUT_CLASS}
            />
          </div>
          <div>
            <label className={LABEL_CLASS}>LinkedIn</label>
            <input
              type="text"
              value={resume.personal.linkedin}
              onChange={(e) => updatePersonal('linkedin', e.target.value)}
              placeholder="linkedin.com/in/elenavance"
              className={INPUT_CLASS}
            />
          </div>
          <div>
            <label className={LABEL_CLASS}>GitHub</label>
            <input
              type="text"
              value={resume.personal.github}
              onChange={(e) => updatePersonal('github', e.target.value)}
              placeholder="github.com/elenavance"
              className={INPUT_CLASS}
            />
          </div>
          <div className="sm:col-span-2">
            <label className={LABEL_CLASS}>Registration / License ID (COA Reg. No. / Cert ID)</label>
            <input
              type="text"
              value={resume.personal.registrationNo || ''}
              onChange={(e) => updatePersonal('registrationNo', e.target.value)}
              placeholder="e.g. COA/2021/148290 or Google UX Cert"
              className={INPUT_CLASS}
            />
          </div>
        </div>

        {/* Toggleable Designer & Architect Portfolio Strip + QR Code */}
        <div className="pt-2 border-t border-neutral-100 dark:border-neutral-800/80">
          <button
            type="button"
            onClick={() => setShowStudioFields((prev) => !prev)}
            className="w-full py-2 px-3 rounded-xl bg-orange-50/70 dark:bg-orange-950/30 border border-orange-200/70 dark:border-orange-900/50 flex items-center justify-between text-xs font-semibold text-orange-700 dark:text-orange-300 cursor-pointer"
          >
            <span className="flex items-center gap-1.5">
              <BadgeCheck className="w-3.5 h-3.5" />
              Designer &amp; Architect Portfolio Links + QR Code
            </span>
            <ChevronDown
              className={`w-3.5 h-3.5 transition-transform ${showStudioFields ? 'rotate-180' : ''}`}
            />
          </button>

          {showStudioFields && (
            <div className="mt-2.5 space-y-2.5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div>
                  <label className={LABEL_CLASS}>Behance</label>
                  <input
                    type="text"
                    value={resume.personal.behance || ''}
                    onChange={(e) => updatePersonal('behance', e.target.value)}
                    placeholder="behance.net/username"
                    className={INPUT_CLASS}
                  />
                </div>
                <div>
                  <label className={LABEL_CLASS}>Dribbble</label>
                  <input
                    type="text"
                    value={resume.personal.dribbble || ''}
                    onChange={(e) => updatePersonal('dribbble', e.target.value)}
                    placeholder="dribbble.com/username"
                    className={INPUT_CLASS}
                  />
                </div>
                <div>
                  <label className={LABEL_CLASS}>Figma Community</label>
                  <input
                    type="text"
                    value={resume.personal.figma || ''}
                    onChange={(e) => updatePersonal('figma', e.target.value)}
                    placeholder="figma.com/@username"
                    className={INPUT_CLASS}
                  />
                </div>
                <div>
                  <label className={LABEL_CLASS}>ArchDaily</label>
                  <input
                    type="text"
                    value={resume.personal.archdaily || ''}
                    onChange={(e) => updatePersonal('archdaily', e.target.value)}
                    placeholder="archdaily.com/office/..."
                    className={INPUT_CLASS}
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className={LABEL_CLASS}>Instagram / Studio Handle</label>
                  <input
                    type="text"
                    value={resume.personal.instagram || ''}
                    onChange={(e) => updatePersonal('instagram', e.target.value)}
                    placeholder="@studio.handle"
                    className={INPUT_CLASS}
                  />
                </div>
              </div>

              <div className="p-2.5 rounded-xl bg-neutral-50 dark:bg-neutral-950/70 border border-neutral-200/80 dark:border-neutral-800 flex items-center justify-between gap-3">
                <label className="flex items-center gap-2 text-xs font-semibold text-neutral-700 dark:text-neutral-200 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={Boolean(resume.personal.showQrCode)}
                    onChange={(e) => updatePersonal('showQrCode', e.target.checked)}
                    className="rounded border-neutral-300 text-orange-600 focus:ring-orange-500"
                  />
                  <QrCode className="w-3.5 h-3.5 text-orange-500" />
                  <span>Show Portfolio QR Code on Resume</span>
                </label>
                {resume.personal.showQrCode &&
                  (resume.personal.website || resume.personal.behance || resume.personal.figma) && (
                    <div className="p-1 bg-white rounded-md border border-neutral-200 shrink-0">
                      <QRCodeSVG
                        value={`https://${(
                          resume.personal.website ||
                          resume.personal.behance ||
                          resume.personal.figma
                        ).replace(/^https?:\/\//, '')}`}
                        size={36}
                      />
                    </div>
                  )}
              </div>
            </div>
          )}
        </div>
      </AccordionSection>

      {/* 2. Professional Summary */}
      <AccordionSection
        id="summary"
        title="Professional Summary"
        icon={FileText}
        isOpen={openSections.summary}
        onToggle={toggleSection}
      >
        <div className="pt-2">
          <label className={LABEL_CLASS}>2–4 concise sentences highlighting impact & expertise</label>
          <textarea
            rows={4}
            value={resume.summary}
            onChange={(e) => onChange({ ...resume, summary: e.target.value })}
            placeholder="Product-minded engineer with 7+ years of experience..."
            className={INPUT_CLASS}
          />
        </div>
      </AccordionSection>

      {/* 3. Work Experience */}
      <AccordionSection
        id="experience"
        title="Work Experience"
        icon={Briefcase}
        badge={resume.experience.length}
        isOpen={openSections.experience}
        onToggle={toggleSection}
      >
        <div className="pt-2 space-y-3">
          <Reorder.Group
            axis="y"
            values={resume.experience}
            onReorder={(newOrder) => updateList('experience', newOrder)}
            className="space-y-3"
          >
            {resume.experience.map((exp) => (
              <Reorder.Item
                key={exp.id}
                value={exp}
                whileDrag={{ scale: 1.01, boxShadow: '0 14px 30px rgba(15, 23, 42, 0.16)' }}
                className="p-3.5 rounded-xl bg-slate-50/90 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-2.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <GripVertical className="w-4 h-4 text-slate-400 cursor-grab active:cursor-grabbing shrink-0" />
                    <span className="text-xs font-bold text-slate-800 dark:text-slate-200 truncate">
                      {exp.role || exp.company || 'New Experience'}
                    </span>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => duplicateItem('experience', exp, 'exp')}
                      title="Duplicate entry"
                      className="p-1.5 rounded-lg text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 dark:hover:bg-indigo-950/50 cursor-pointer"
                    >
                      <Copy className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteItem('experience', exp.id)}
                      title="Delete entry"
                      className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/50 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <input
                    type="text"
                    value={exp.role}
                    onChange={(e) => updateItemField('experience', exp.id, 'role', e.target.value)}
                    placeholder="Job Title"
                    className={INPUT_CLASS}
                  />
                  <input
                    type="text"
                    value={exp.company}
                    onChange={(e) => updateItemField('experience', exp.id, 'company', e.target.value)}
                    placeholder="Company"
                    className={INPUT_CLASS}
                  />
                  <input
                    type="text"
                    value={exp.startDate}
                    onChange={(e) => updateItemField('experience', exp.id, 'startDate', e.target.value)}
                    placeholder="Start (e.g. Mar 2023)"
                    className={INPUT_CLASS}
                  />
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      disabled={exp.current}
                      value={exp.current ? 'Present' : exp.endDate}
                      onChange={(e) => updateItemField('experience', exp.id, 'endDate', e.target.value)}
                      placeholder="End Date"
                      className={`${INPUT_CLASS} disabled:opacity-50`}
                    />
                  </div>
                </div>

                <div className="flex items-center justify-between gap-2">
                  <input
                    type="text"
                    value={exp.location}
                    onChange={(e) => updateItemField('experience', exp.id, 'location', e.target.value)}
                    placeholder="Location (e.g. Remote)"
                    className={`${INPUT_CLASS} flex-1`}
                  />
                  <label className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 dark:text-slate-300 shrink-0 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={Boolean(exp.current)}
                      onChange={(e) => updateItemField('experience', exp.id, 'current', e.target.checked)}
                      className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                    />
                    Current
                  </label>
                </div>

                {/* Bullets */}
                <div className="space-y-1.5 pt-1">
                  <label className={LABEL_CLASS}>Achievement Bullets</label>
                  {(exp.bullets || []).map((bullet, bIdx) => (
                    <div key={bIdx} className="flex items-start gap-1.5">
                      <textarea
                        rows={2}
                        value={bullet}
                        onChange={(e) => updateBullet(exp.id, bIdx, e.target.value)}
                        placeholder="Quantified achievement (e.g. Reduced latency by 40%...)"
                        className={`${INPUT_CLASS} text-xs py-1.5`}
                      />
                      <button
                        type="button"
                        onClick={() => removeBullet(exp.id, bIdx)}
                        className="p-1.5 mt-1 text-slate-400 hover:text-rose-500 cursor-pointer"
                        title="Remove bullet"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                  <button
                    type="button"
                    onClick={() => addBullet(exp.id)}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add bullet</span>
                  </button>

                  {/* Action-Verb Suggestions */}
                  <div className="pt-1.5">
                    <div className="flex items-center gap-1 text-[11px] font-semibold text-neutral-500 dark:text-neutral-400 mb-1.5">
                      <Sparkles className="w-3 h-3 text-orange-500" />
                      <span>Click an action verb to start a bullet:</span>
                    </div>
                    <div className="flex flex-wrap gap-1">
                      {ACTION_VERBS.slice(0, 8).map((verb) => (
                        <button
                          key={verb}
                          type="button"
                          onClick={() => applyActionVerb(exp.id, verb)}
                          className="px-2 py-0.5 rounded-md text-[11px] font-medium bg-orange-50 dark:bg-orange-950/60 text-orange-700 dark:text-orange-300 hover:bg-orange-100 dark:hover:bg-orange-900/70 transition-colors cursor-pointer"
                        >
                          + {verb}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </Reorder.Item>
            ))}
          </Reorder.Group>

          <button
            type="button"
            onClick={addExperience}
            className="w-full py-2.5 rounded-xl border border-dashed border-slate-300 dark:border-slate-700 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:border-indigo-400 hover:text-indigo-600 dark:hover:text-indigo-400 flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Add Work Experience</span>
          </button>
        </div>
      </AccordionSection>

      {/* 4. Education */}
      <AccordionSection
        id="education"
        title="Education"
        icon={GraduationCap}
        badge={resume.education.length}
        isOpen={openSections.education}
        onToggle={toggleSection}
      >
        <div className="pt-2 space-y-3">
          <Reorder.Group
            axis="y"
            values={resume.education}
            onReorder={(newOrder) => updateList('education', newOrder)}
            className="space-y-3"
          >
            {resume.education.map((edu) => (
              <Reorder.Item
                key={edu.id}
                value={edu}
                whileDrag={{ scale: 1.01, boxShadow: '0 14px 30px rgba(15, 23, 42, 0.16)' }}
                className="p-3.5 rounded-xl bg-slate-50/90 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-2"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <GripVertical className="w-4 h-4 text-slate-400 cursor-grab shrink-0" />
                    <span className="text-xs font-bold text-slate-800 dark:text-slate-200 truncate">
                      {edu.degree || edu.school || 'New Education'}
                    </span>
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => duplicateItem('education', edu, 'edu')}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-indigo-600 cursor-pointer"
                    >
                      <Copy className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteItem('education', edu.id)}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <input
                    type="text"
                    value={edu.degree}
                    onChange={(e) => updateItemField('education', edu.id, 'degree', e.target.value)}
                    placeholder="Degree / Major"
                    className={INPUT_CLASS}
                  />
                  <input
                    type="text"
                    value={edu.school}
                    onChange={(e) => updateItemField('education', edu.id, 'school', e.target.value)}
                    placeholder="University / School"
                    className={INPUT_CLASS}
                  />
                  <input
                    type="text"
                    value={edu.startDate}
                    onChange={(e) => updateItemField('education', edu.id, 'startDate', e.target.value)}
                    placeholder="Start Year"
                    className={INPUT_CLASS}
                  />
                  <input
                    type="text"
                    value={edu.endDate}
                    onChange={(e) => updateItemField('education', edu.id, 'endDate', e.target.value)}
                    placeholder="End Year"
                    className={INPUT_CLASS}
                  />
                  <input
                    type="text"
                    value={edu.gpa}
                    onChange={(e) => updateItemField('education', edu.id, 'gpa', e.target.value)}
                    placeholder="GPA (optional)"
                    className={INPUT_CLASS}
                  />
                  <input
                    type="text"
                    value={edu.highlights}
                    onChange={(e) => updateItemField('education', edu.id, 'highlights', e.target.value)}
                    placeholder="Honors / Coursework"
                    className={INPUT_CLASS}
                  />
                </div>
              </Reorder.Item>
            ))}
          </Reorder.Group>

          <button
            type="button"
            onClick={() =>
              updateList('education', [
                ...resume.education,
                { id: uid('edu'), degree: '', school: '', location: '', startDate: '', endDate: '', gpa: '', highlights: '' },
              ])
            }
            className="w-full py-2.5 rounded-xl border border-dashed border-slate-300 dark:border-slate-700 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:border-indigo-400 hover:text-indigo-600 flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Add Education</span>
          </button>
        </div>
      </AccordionSection>

      {/* 5. Projects */}
      <AccordionSection
        id="projects"
        title="Projects"
        icon={FolderGit2}
        badge={resume.projects.length}
        isOpen={openSections.projects}
        onToggle={toggleSection}
      >
        <div className="pt-2 space-y-3">
          <Reorder.Group
            axis="y"
            values={resume.projects}
            onReorder={(newOrder) => updateList('projects', newOrder)}
            className="space-y-3"
          >
            {resume.projects.map((proj) => (
              <Reorder.Item
                key={proj.id}
                value={proj}
                whileDrag={{ scale: 1.01, boxShadow: '0 14px 30px rgba(15, 23, 42, 0.16)' }}
                className="p-3.5 rounded-xl bg-slate-50/90 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-2"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <GripVertical className="w-4 h-4 text-slate-400 cursor-grab shrink-0" />
                    <span className="text-xs font-bold text-slate-800 dark:text-slate-200 truncate">
                      {proj.name || 'New Project'}
                    </span>
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => duplicateItem('projects', proj, 'proj')}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-indigo-600 cursor-pointer"
                    >
                      <Copy className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteItem('projects', proj.id)}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <input
                    type="text"
                    value={proj.name}
                    onChange={(e) => updateItemField('projects', proj.id, 'name', e.target.value)}
                    placeholder="Project Name"
                    className={INPUT_CLASS}
                  />
                  <input
                    type="text"
                    value={proj.link}
                    onChange={(e) => updateItemField('projects', proj.id, 'link', e.target.value)}
                    placeholder="URL / GitHub"
                    className={INPUT_CLASS}
                  />
                </div>
                <input
                  type="text"
                  value={proj.tech}
                  onChange={(e) => updateItemField('projects', proj.id, 'tech', e.target.value)}
                  placeholder="Tech Stack (e.g. React, TypeScript, Node.js)"
                  className={INPUT_CLASS}
                />
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <input
                    type="text"
                    value={proj.area || ''}
                    onChange={(e) => updateItemField('projects', proj.id, 'area', e.target.value)}
                    placeholder="Sq. Ft. / Area"
                    className={INPUT_CLASS}
                  />
                  <input
                    type="text"
                    value={proj.typology || ''}
                    onChange={(e) => updateItemField('projects', proj.id, 'typology', e.target.value)}
                    placeholder="Typology (UI/UX, Residential)"
                    className={INPUT_CLASS}
                  />
                  <input
                    type="text"
                    value={proj.tools || ''}
                    onChange={(e) => updateItemField('projects', proj.id, 'tools', e.target.value)}
                    placeholder="Tools (AutoCAD, Figma)"
                    className={INPUT_CLASS}
                  />
                </div>
                <textarea
                  rows={2}
                  value={proj.description}
                  onChange={(e) => updateItemField('projects', proj.id, 'description', e.target.value)}
                  placeholder="Short description of what it does and impact..."
                  className={INPUT_CLASS}
                />
              </Reorder.Item>
            ))}
          </Reorder.Group>

          <button
            type="button"
            onClick={() =>
              updateList('projects', [
                ...resume.projects,
                { id: uid('proj'), name: '', tech: '', area: '', typology: '', tools: '', link: '', description: '' },
              ])
            }
            className="w-full py-2.5 rounded-xl border border-dashed border-slate-300 dark:border-slate-700 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:border-indigo-400 hover:text-indigo-600 flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Add Project</span>
          </button>
        </div>
      </AccordionSection>

      {/* 6. Skills (Tag Input) */}
      <AccordionSection
        id="skills"
        title="Skills"
        icon={Wrench}
        badge={resume.skills.length}
        isOpen={openSections.skills}
        onToggle={toggleSection}
      >
        <div className="pt-2 space-y-2.5">
          <div className="flex gap-2">
            <input
              type="text"
              value={skillInput}
              onChange={(e) => setSkillInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ',') {
                  e.preventDefault();
                  handleAddTag('skills', skillInput, setSkillInput);
                }
              }}
              placeholder="Type a skill and press Enter..."
              className={`${INPUT_CLASS} min-w-0 flex-1`}
            />
            <button
              type="button"
              onClick={() => handleAddTag('skills', skillInput, setSkillInput)}
              className="px-3.5 py-2 rounded-xl bg-orange-600 text-white text-xs font-semibold hover:bg-orange-500 cursor-pointer shrink-0"
            >
              Add
            </button>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {resume.skills.map((skill, idx) => (
              <span
                key={idx}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium bg-orange-50 dark:bg-orange-950/60 text-orange-700 dark:text-orange-300 border border-orange-200/70 dark:border-orange-800/70"
              >
                <span>{skill}</span>
                <button
                  type="button"
                  onClick={() =>
                    onChange({
                      ...resume,
                      skills: resume.skills.filter((_, i) => i !== idx),
                    })
                  }
                  className="hover:text-rose-500 cursor-pointer"
                  aria-label={`Remove ${skill}`}
                >
                  <X className="w-3 h-3" />
                </button>
              </span>
            ))}
          </div>

          {resume.skills.length > 0 && (
            <div className="pt-2 border-t border-neutral-100 dark:border-neutral-800/80">
              <button
                type="button"
                onClick={() => setShowSkillRatings((prev) => !prev)}
                className="w-full py-1.5 px-2.5 rounded-xl bg-neutral-100/80 dark:bg-neutral-900 border border-neutral-200/70 dark:border-neutral-800 flex items-center justify-between text-[11px] font-semibold text-neutral-700 dark:text-neutral-300 cursor-pointer"
              >
                <span className="flex items-center gap-1.5">
                  <SlidersHorizontal className="w-3.5 h-3.5 text-orange-500" />
                  Skill Proficiency Ratings (for Visual / Non-ATS Templates)
                </span>
                <ChevronDown className={`w-3.5 h-3.5 transition-transform ${showSkillRatings ? 'rotate-180' : ''}`} />
              </button>

              {showSkillRatings && (
                <div className="mt-2.5 space-y-2">
                  {resume.skills.slice(0, 10).map((skill, idx) => {
                    const val = skillRatings[skill] ?? Math.max(70, 95 - idx * 3);
                    return (
                      <div key={skill} className="flex items-center gap-2.5 text-xs">
                        <span className="w-28 truncate font-medium text-neutral-700 dark:text-neutral-300">{skill}</span>
                        <input
                          type="range"
                          min="20"
                          max="100"
                          step="5"
                          value={val}
                          onChange={(e) => updateSkillRating(skill, e.target.value)}
                          className="flex-1 accent-orange-500 cursor-pointer"
                        />
                        <span className="w-9 text-right font-mono text-[11px] text-orange-600 dark:text-orange-400">
                          {val}%
                        </span>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </div>
      </AccordionSection>

      {/* 7. Certifications & Languages */}
      <AccordionSection
        id="certifications"
        title="Certifications & Languages"
        icon={Award}
        badge={resume.certifications.length}
        isOpen={openSections.certifications}
        onToggle={toggleSection}
      >
        <div className="pt-2 space-y-3">
          {resume.certifications.map((cert) => (
            <div
              key={cert.id}
              className="p-3 rounded-xl bg-slate-50/90 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-2"
            >
              <div className="flex items-center justify-between gap-2">
                <input
                  type="text"
                  value={cert.name}
                  onChange={(e) => updateItemField('certifications', cert.id, 'name', e.target.value)}
                  placeholder="Certification Name"
                  className={INPUT_CLASS}
                />
                <button
                  type="button"
                  onClick={() => deleteItem('certifications', cert.id)}
                  className="p-1.5 text-slate-400 hover:text-rose-600 cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <input
                  type="text"
                  value={cert.issuer}
                  onChange={(e) => updateItemField('certifications', cert.id, 'issuer', e.target.value)}
                  placeholder="Issuer"
                  className={INPUT_CLASS}
                />
                <input
                  type="text"
                  value={cert.year}
                  onChange={(e) => updateItemField('certifications', cert.id, 'year', e.target.value)}
                  placeholder="Year"
                  className={INPUT_CLASS}
                />
              </div>
            </div>
          ))}

          <button
            type="button"
            onClick={() =>
              updateList('certifications', [
                ...resume.certifications,
                { id: uid('cert'), name: '', issuer: '', year: '' },
              ])
            }
            className="w-full py-2 rounded-xl border border-dashed border-slate-300 dark:border-slate-700 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:border-indigo-400 hover:text-indigo-600 flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Add Certification</span>
          </button>

          <div className="pt-2 border-t border-slate-200 dark:border-slate-800 space-y-2">
            <label className={LABEL_CLASS}>Languages</label>
            <div className="flex gap-2">
              <input
                type="text"
                value={langInput}
                onChange={(e) => setLangInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ',') {
                    e.preventDefault();
                    handleAddTag('languages', langInput, setLangInput);
                  }
                }}
                placeholder="e.g. English (Native)"
                className={INPUT_CLASS}
              />
              <button
                type="button"
                onClick={() => handleAddTag('languages', langInput, setLangInput)}
                className="px-3.5 py-2 rounded-xl bg-slate-800 dark:bg-slate-700 text-white text-xs font-semibold cursor-pointer"
              >
                Add
              </button>
            </div>
            <div className="space-y-1.5">
              {resume.languages.map((lang, idx) => {
                const level = languageRatings[lang] ?? 4;
                return (
                  <div
                    key={idx}
                    className="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg text-xs font-medium bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300"
                  >
                    <span className="truncate">{lang}</span>
                    <div className="flex items-center gap-2 shrink-0">
                      <div className="flex items-center gap-1" title="Fluency level (1-5)">
                        {[1, 2, 3, 4, 5].map((dot) => (
                          <button
                            key={dot}
                            type="button"
                            onClick={() => updateLanguageRating(lang, dot)}
                            className={`w-2.5 h-2.5 rounded-full transition-colors cursor-pointer ${
                              dot <= level ? 'bg-orange-500' : 'bg-neutral-300 dark:bg-neutral-600'
                            }`}
                            aria-label={`Set ${lang} fluency to ${dot} of 5`}
                          />
                        ))}
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          onChange({
                            ...resume,
                            languages: resume.languages.filter((_, i) => i !== idx),
                          })
                        }
                        className="hover:text-rose-500 cursor-pointer"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Interests & Hobbies with Icons */}
          <div className="pt-2 border-t border-slate-200 dark:border-slate-800 space-y-2">
            <label className={LABEL_CLASS}>Interests &amp; Hobbies (for Visual Templates)</label>
            <div className="flex gap-1.5">
              <select
                value={interestIcon}
                onChange={(e) => setInterestIcon(e.target.value)}
                aria-label="Interest icon"
                className="px-2 py-2 rounded-xl text-xs bg-neutral-50 dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 text-neutral-800 dark:text-neutral-200"
              >
                <option value="Camera">Camera</option>
                <option value="PenTool">Design</option>
                <option value="Plane">Travel</option>
                <option value="Code">Code</option>
                <option value="Music">Music</option>
                <option value="Compass">Explore</option>
              </select>
              <input
                type="text"
                value={interestInput}
                onChange={(e) => setInterestInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    addInterest();
                  }
                }}
                placeholder="e.g. Photography"
                className={`${INPUT_CLASS} min-w-0 flex-1`}
              />
              <button
                type="button"
                onClick={addInterest}
                className="px-3 py-2 rounded-xl bg-orange-600 text-white text-xs font-semibold cursor-pointer shrink-0"
              >
                Add
              </button>
            </div>
            {interests.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {interests.map((item, idx) => {
                  const IconMap = { Camera, PenTool, Plane, Code, Music, Compass };
                  const InterestIcon = IconMap[item.icon] || Compass;
                  return (
                    <span
                      key={`${item.name}-${idx}`}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium bg-orange-50 dark:bg-orange-950/50 text-orange-700 dark:text-orange-300 border border-orange-200/70 dark:border-orange-800/60"
                    >
                      <InterestIcon className="w-3 h-3" />
                      <span>{item.name}</span>
                      <button
                        type="button"
                        onClick={() =>
                          onChange({
                            ...resume,
                            interests: interests.filter((_, i) => i !== idx),
                          })
                        }
                        className="hover:text-rose-500 cursor-pointer"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </span>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </AccordionSection>

      {/* 8. Custom Section */}
      <AccordionSection
        id="custom"
        title="Custom Section"
        icon={Layers}
        badge={resume.customSection?.items?.length || 0}
        isOpen={openSections.custom}
        onToggle={toggleSection}
      >
        <div className="pt-2 space-y-3">
          <div>
            <label className={LABEL_CLASS}>Section Heading</label>
            <input
              type="text"
              value={resume.customSection?.title || ''}
              onChange={(e) =>
                onChange({
                  ...resume,
                  customSection: { ...resume.customSection, title: e.target.value },
                })
              }
              placeholder="Awards, Volunteering, Publications..."
              className={INPUT_CLASS}
            />
          </div>

          {(resume.customSection?.items || []).map((item) => (
            <div
              key={item.id}
              className="p-3 rounded-xl bg-slate-50/90 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-2"
            >
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={item.title}
                  onChange={(e) =>
                    onChange({
                      ...resume,
                      customSection: {
                        ...resume.customSection,
                        items: resume.customSection.items.map((x) =>
                          x.id === item.id ? { ...x, title: e.target.value } : x
                        ),
                      },
                    })
                  }
                  placeholder="Item Title"
                  className={INPUT_CLASS}
                />
                <button
                  type="button"
                  onClick={() =>
                    onChange({
                      ...resume,
                      customSection: {
                        ...resume.customSection,
                        items: resume.customSection.items.filter((x) => x.id !== item.id),
                      },
                    })
                  }
                  className="p-1.5 text-slate-400 hover:text-rose-600 cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
              <input
                type="text"
                value={item.subtitle}
                onChange={(e) =>
                  onChange({
                    ...resume,
                    customSection: {
                      ...resume.customSection,
                      items: resume.customSection.items.map((x) =>
                        x.id === item.id ? { ...x, subtitle: e.target.value } : x
                      ),
                    },
                  })
                }
                placeholder="Date or Subtitle"
                className={INPUT_CLASS}
              />
              <textarea
                rows={2}
                value={item.description}
                onChange={(e) =>
                  onChange({
                    ...resume,
                    customSection: {
                      ...resume.customSection,
                      items: resume.customSection.items.map((x) =>
                        x.id === item.id ? { ...x, description: e.target.value } : x
                      ),
                    },
                  })
                }
                placeholder="Details..."
                className={INPUT_CLASS}
              />
            </div>
          ))}

          <button
            type="button"
            onClick={() =>
              onChange({
                ...resume,
                customSection: {
                  ...resume.customSection,
                  items: [
                    ...(resume.customSection?.items || []),
                    { id: uid('cust'), title: '', subtitle: '', description: '' },
                  ],
                },
              })
            }
            className="w-full py-2 rounded-xl border border-dashed border-slate-300 dark:border-slate-700 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:border-indigo-400 hover:text-indigo-600 flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Add Custom Item</span>
          </button>
        </div>
      </AccordionSection>
    </div>
  );
}
