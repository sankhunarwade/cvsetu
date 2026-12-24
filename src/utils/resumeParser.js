import * as pdfjsLib from 'pdfjs-dist';
import mammoth from 'mammoth';
import { EMPTY_RESUME } from '../data/resumeData';
import { parseImportedJSON, uid } from './storage';

pdfjsLib.GlobalWorkerOptions.workerSrc = new URL(
  'pdfjs-dist/build/pdf.worker.min.mjs',
  import.meta.url
).toString();

function groupItemsIntoLines(items, yTolerance = 5) {
  if (!items.length) return [];
  const sorted = [...items].sort((a, b) => b.y - a.y || a.x - b.x);
  const lines = [];

  for (const item of sorted) {
    const lastLine = lines[lines.length - 1];
    if (lastLine && Math.abs(item.y - lastLine.y) <= yTolerance) {
      lastLine.items.push(item);
    } else {
      lines.push({ y: item.y, items: [item] });
    }
  }

  return lines
    .map((line) =>
      line.items
        .sort((a, b) => a.x - b.x)
        .map((part) => part.str)
        .join(' ')
        .replace(/\s+/g, ' ')
        .trim()
    )
    .filter(Boolean);
}

function detectColumnSplitX(items, pageWidth) {
  if (!items.length || pageWidth <= 0) return null;
  const minSplit = pageWidth * 0.26;
  const maxSplit = pageWidth * 0.52;
  let bestSplit = null;
  let bestScore = Infinity;

  for (let x = minSplit; x <= maxSplit; x += 8) {
    let crossing = 0;
    let leftCount = 0;
    let rightCount = 0;
    for (const it of items) {
      const x1 = it.x;
      const x2 = it.x + it.w;
      if (x1 < x - 6 && x2 > x + 6) {
        crossing += 1;
      } else if (x2 <= x + 6) {
        leftCount += 1;
      } else {
        rightCount += 1;
      }
    }
    if (leftCount >= 4 && rightCount >= 4 && crossing <= 1) {
      const score = crossing * 100 + Math.abs(leftCount - rightCount) * 0.1;
      if (score < bestScore) {
        bestScore = score;
        bestSplit = x;
      }
    }
  }
  return bestSplit;
}

async function extractTextFromPdf(file) {
  const buffer = await file.arrayBuffer();
  const pdf = await pdfjsLib.getDocument({ data: buffer }).promise;
  const pageTexts = [];

  for (let pageNum = 1; pageNum <= pdf.numPages; pageNum += 1) {
    const page = await pdf.getPage(pageNum);
    const viewport = page.getViewport({ scale: 1 });
    const content = await page.getTextContent();

    const rawItems = content.items
      .filter((item) => item && typeof item.str === 'string' && item.str.trim())
      .map((item) => ({
        x: item.transform?.[4] ?? 0,
        y: item.transform?.[5] ?? 0,
        w: item.width ?? 0,
        str: item.str.trim(),
      }))
      .filter((it) => !/^add\s*photo$/i.test(it.str));

    if (!rawItems.length) continue;

    // Separate top header band on page 1 (above ~82% height if two-column body starts below)
    const bodyThresholdY = pageNum === 1 ? viewport.height * 0.81 : viewport.height * 0.96;
    const headerItems = pageNum === 1 ? rawItems.filter((it) => it.y > bodyThresholdY) : [];
    const bodyItems = pageNum === 1 ? rawItems.filter((it) => it.y <= bodyThresholdY) : rawItems;

    const splitX = detectColumnSplitX(bodyItems, viewport.width);
    const lines = [];

    if (headerItems.length) {
      lines.push(...groupItemsIntoLines(headerItems));
    }

    if (splitX !== null) {
      const leftItems = bodyItems.filter((it) => it.x + it.w / 2 < splitX);
      const rightItems = bodyItems.filter((it) => it.x + it.w / 2 >= splitX);
      lines.push(...groupItemsIntoLines(leftItems));
      lines.push(...groupItemsIntoLines(rightItems));
    } else {
      lines.push(...groupItemsIntoLines(bodyItems));
    }

    pageTexts.push(lines.join('\n'));
  }

  return pageTexts.join('\n');
}

async function extractTextFromDocx(file) {
  const arrayBuffer = await file.arrayBuffer();
  const htmlResult = await mammoth.convertToHtml({ arrayBuffer });
  const html = htmlResult?.value || '';

  if (html && typeof DOMParser !== 'undefined') {
    const doc = new DOMParser().parseFromString(html, 'text/html');
    const lines = [];

    const collectBlockLines = (root) => {
      const blocks = root.querySelectorAll('h1, h2, h3, h4, h5, h6, p, li');
      if (blocks.length > 0) {
        blocks.forEach((el) => {
          const txt = (el.textContent || '').replace(/\s+/g, ' ').trim();
          if (txt) {
            lines.push(el.tagName === 'LI' ? `• ${txt}` : txt);
          }
        });
      } else {
        const txt = (root.textContent || '').replace(/\s+/g, ' ').trim();
        if (txt) lines.push(txt);
      }
    };

    const tables = Array.from(doc.body.querySelectorAll('table'));
    if (tables.length > 0) {
      // Handle 2-column layout tables cleanly by reading column-by-column
      Array.from(doc.body.children).forEach((child) => {
        if (child.tagName === 'TABLE') {
          const rows = Array.from(child.querySelectorAll('tr'));
          const maxCols = Math.max(0, ...rows.map((r) => r.children.length));
          if (maxCols === 2) {
            for (let col = 0; col < 2; col += 1) {
              rows.forEach((r) => {
                const cell = r.children[col];
                if (cell) collectBlockLines(cell);
              });
            }
          } else {
            collectBlockLines(child);
          }
        } else {
          collectBlockLines(child);
        }
      });
    } else {
      collectBlockLines(doc.body);
    }

    if (lines.length > 0) return lines.join('\n');
  }

  const rawResult = await mammoth.extractRawText({ arrayBuffer });
  return rawResult?.value || '';
}

function preprocessImageForOcr(file) {
  return new Promise((resolve) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      const minWidth = 1600;
      const scale = img.width < minWidth ? Math.min(3.5, minWidth / Math.max(1, img.width)) : 1;
      const w = Math.round(img.width * scale);
      const h = Math.round(img.height * scale);
      const canvas = document.createElement('canvas');
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext('2d');
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, w, h);
      ctx.filter = 'grayscale(100%)';
      ctx.drawImage(img, 0, 0, w, h);
      resolve({ canvas, width: w, height: h });
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      resolve(null);
    };
    img.src = url;
  });
}

async function extractTextFromImage(file) {
  const { createWorker } = await import('tesseract.js');
  const pre = await preprocessImageForOcr(file);
  const input = pre?.canvas || file;
  const worker = await createWorker('eng');
  let result;
  try {
    result = await worker.recognize(input, {}, { blocks: true });
  } finally {
    await worker.terminate();
  }

  const rawItems = [];
  const blocks = result?.data?.blocks || [];
  let heightSum = 0;
  for (const block of blocks) {
    for (const para of block.paragraphs || []) {
      for (const line of para.lines || []) {
        for (const w of line.words || []) {
          const text = (w.text || '').trim();
          if (!text) continue;
          const isAlpha = /[A-Za-z]{2,}/.test(text);
          if (!isAlpha && (w.confidence ?? 100) < 35) continue;
          const boxH = Math.max(8, (w.bbox?.y1 ?? 0) - (w.bbox?.y0 ?? 0));
          heightSum += boxH;
          rawItems.push({
            x: w.bbox?.x0 ?? 0,
            y: (pre?.height ?? 2000) - ((w.bbox?.y0 ?? 0) + (w.bbox?.y1 ?? 0)) / 2,
            w: Math.max(1, (w.bbox?.x1 ?? 0) - (w.bbox?.x0 ?? 0)),
            str: text,
          });
        }
      }
    }
  }

  if (rawItems.length > 0 && pre) {
    const avgH = heightSum / rawItems.length;
    const yTol = Math.max(8, Math.round(avgH * 0.5));
    const splitX = detectColumnSplitX(rawItems, pre.width);
    if (splitX !== null) {
      const leftItems = rawItems.filter((it) => it.x + it.w / 2 < splitX);
      const rightItems = rawItems.filter((it) => it.x + it.w / 2 >= splitX);
      const leftLines = groupItemsIntoLines(leftItems, yTol);
      const rightLines = groupItemsIntoLines(rightItems, yTol);
      const rightStartsWithName =
        rightLines[0] && !SECTION_PATTERNS.some((s) => s.regex.test(rightLines[0]));
      return rightStartsWithName
        ? [...rightLines, ...leftLines].join('\n')
        : [...leftLines, ...rightLines].join('\n');
    }
    return groupItemsIntoLines(rawItems, yTol).join('\n');
  }

  return result?.data?.text || '';
}

const SECTION_PATTERNS = [
  {
    key: 'summary',
    regex: /^(?:professional\s+summary|executive\s+summary|summary|profile|about(?:\s*me)?|objective|career\s+objective)\b[:\s-]*$/i,
  },
  {
    key: 'experience',
    regex: /^(?:(?:academic|professional|work|teaching|industry)\s*(?:&|and)?\s*)*(?:experience|employment\s+history|career\s+history|work\s+history|internships?)\b[:\s-]*$/i,
  },
  {
    key: 'education',
    regex: /^(?:education|academic\s+background|academic\s+qualifications|qualifications|academics)\b[:\s-]*$/i,
  },
  {
    key: 'projects',
    regex: /^(?:projects|key\s+projects|personal\s+projects|notable\s+projects|portfolio)\b[:\s-]*$/i,
  },
  {
    key: 'skills',
    regex: /^(?:skills|technical\s+skills|core\s+skills|core\s+competencies|competencies|technologies|tech\s+stack|tools)\b[:\s-]*$/i,
  },
  {
    key: 'certifications',
    regex: /^(?:certifications?|licenses?\s*&?\s*certifications?|credentials|registration|registrations?)\b[:\s-]*$/i,
  },
  {
    key: 'awards',
    regex: /^(?:awards?\s*(?:&|and)?\s*workshops?|awards?|honors?\s*(?:&|and)?\s*awards?|achievements?|workshops?)\b[:\s-]*$/i,
  },
  {
    key: 'languages',
    regex: /^(?:languages?|languages?\s+known)\b[:\s-]*$/i,
  },
  {
    key: 'interests',
    regex: /^(?:interests?|hobbies|hobbies\s*(?:&|and)?\s*interests?)\b[:\s-]*$/i,
  },
];

const DATE_RANGE_REGEX =
  /((?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Sept|Oct|Nov|Dec)[a-z]*\.?\s+\d{4}|\d{1,2}\/\d{4}|\d{4})\s*(?:[-–—to]+)\s*(Present|Current|Now|(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Sept|Oct|Nov|Dec)[a-z]*\.?\s+\d{4}|\d{1,2}\/\d{4}|\d{4})/i;

const TRAILING_YEAR_REGEX = /\s+\b((?:19|20)\d{2})\b\s*$/;

function stripBulletPrefix(line) {
  return line.replace(/^[•●▪▫◦‣⁃\-*]+\s*/, '').trim();
}

function isBulletLine(line) {
  return /^[•●▪▫◦‣⁃\-*]\s+/.test(line);
}

function isNoiseLine(line) {
  return (
    /^add\s*photo$/i.test(line) ||
    /page\s+\d+\s+of\s+\d+/i.test(line) ||
    /curriculum\s+vitae/i.test(line)
  );
}

function parsePersonalHeader(headerLines, fullText) {
  const emailRegex = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g;
  const emailMatch = fullText.match(emailRegex);
  const phoneMatch = fullText.match(/(?:\+?\d{1,3}[\s.-]?)?(?:\(?\d{3,4}\)?[\s.-]?)?\d{3,5}[\s.-]?\d{4,5}/);
  const linkedinMatch = fullText.match(/(?:https?:\/\/)?(?:www\.)?linkedin\.com\/in\/[a-zA-Z0-9_-]+/i);
  const githubMatch = fullText.match(/(?:https?:\/\/)?(?:www\.)?github\.com\/[a-zA-Z0-9_-]+/i);

  const headerWithoutEmails = headerLines
    .join('\n')
    .replace(emailRegex, ' ')
    .replace(/https?:\/\/(?:www\.)?(?:linkedin|github)\.com\/[^\s]+/gi, ' ');
  const websiteMatch = headerWithoutEmails.match(
    /(?:https?:\/\/)?(?:www\.)?[a-zA-Z0-9-]+\.(?:dev|io|me|co|com|org|net|in|studio|design)(?:\/[^\s,|]*)?/i
  );

  const cleanHeaderLines = headerLines
    .map((l) => l.replace(/add\s*photo/gi, '').trim())
    .filter(
      (l) =>
        l &&
        l.length >= 3 &&
        !/^(?:com|org|net|edu|gov|io|dev|in|www)$/i.test(l) &&
        !l.includes('@') &&
        !/linkedin\.com|github\.com|http|www\./i.test(l) &&
        !/[a-zA-Z0-9-]+\.(?:com|dev|io|me|co|org|net|in)\b/i.test(l) &&
        !/\+?\d[\d\s().-]{6,}/.test(l) &&
        !/street|country|\b\d{5,6}\b/i.test(l) &&
        !/^[A-Za-z\s]+,\s*[A-Za-z\s]+,?$/.test(l) &&
        /[A-Za-z]{2,}/.test(l)
    );

  const fullName = cleanHeaderLines[0]
    ? cleanHeaderLines[0].split('|')[0].trim().slice(0, 60)
    : '';

  const titleLines = [];
  for (let i = 1; i < cleanHeaderLines.length && i <= 2; i += 1) {
    const candidate = cleanHeaderLines[i];
    if (/registered|council|coa/i.test(candidate)) continue;
    if (candidate.length <= 75) titleLines.push(candidate);
  }
  const jobTitle = titleLines.join(' ').trim();

  const regLine = headerLines.find((l) => /registered|council\s+of\s+architecture|\bCOA\b/i.test(l));

  const locLine = headerLines.find(
    (l) =>
      (/^[A-Za-z\s]+,\s*[A-Za-z\s]{2,}$/.test(l) ||
        /,\s*[A-Z]{2}\b|India|USA|UK|Canada|Remote|Ahmedabad|Gujarat|Bangalore|Bengaluru|Mumbai|Delhi|Pune|Hyderabad|Chennai|San Francisco|New York|London/i.test(
          l
        )) &&
      !l.includes('@') &&
      !/council\s+of\s+architecture/i.test(l)
  );

  let location = '';
  if (locLine) {
    const parts = locLine
      .split(/[|•·]/)
      .map((p) => p.trim())
      .filter((p) => p && !p.includes('@') && !/http|linkedin|github|\d{5,}/i.test(p));
    location = parts.find((p) => /,|[A-Za-z]{3,}/.test(p)) || '';
  }

  return {
    fullName,
    jobTitle,
    email: emailMatch ? emailMatch[0] : '',
    phone: phoneMatch && phoneMatch[0].replace(/\D/g, '').length >= 8 ? phoneMatch[0].trim() : '',
    location,
    website: websiteMatch ? websiteMatch[0].replace(/^https?:\/\//i, '') : '',
    linkedin: linkedinMatch ? linkedinMatch[0].replace(/^https?:\/\//i, '') : '',
    github: githubMatch ? githubMatch[0].replace(/^https?:\/\//i, '') : '',
    registrationNo: regLine ? regLine.trim() : '',
  };
}

function parseExperienceLines(lines) {
  if (!lines.length) return [];
  const entries = [];
  let current = null;

  for (const raw of lines) {
    const line = raw.trim();
    if (!line || isNoiseLine(line)) continue;

    const dateMatch = line.match(DATE_RANGE_REGEX);
    const singleYearMatch = !dateMatch && !isBulletLine(line) ? line.match(TRAILING_YEAR_REGEX) : null;

    if ((dateMatch || singleYearMatch) && !isBulletLine(line)) {
      const matchObj = dateMatch || singleYearMatch;
      const beforeDate = line.slice(0, matchObj.index).replace(/[|•·\-–—]+$/, '').trim();
      const startDate = dateMatch ? dateMatch[1].trim() : singleYearMatch[1].trim();
      const endDate = dateMatch ? dateMatch[2].trim() : singleYearMatch[1].trim();
      const isCurrent = dateMatch ? /present|current|now/i.test(endDate) : false;

      // If the line is purely a date range (e.g. "2018 - Present") right below Role/Company, attach it to current entry
      if (!beforeDate && current && !current.startDate && current.bullets.length === 0) {
        current.startDate = startDate;
        current.endDate = isCurrent ? 'Present' : endDate;
        current.current = isCurrent;
        continue;
      }

      if (current) entries.push(current);

      let role = beforeDate;
      let company = '';
      if (beforeDate.includes(' at ')) {
        const [r, c] = beforeDate.split(' at ');
        role = r.trim();
        company = c.trim();
      } else if (/[|·—–]/.test(beforeDate)) {
        const parts = beforeDate.split(/\s*[|·—–]\s*/).filter(Boolean);
        role = parts[0] || '';
        company = parts[1] || '';
      }

      current = {
        id: uid('exp'),
        role,
        company,
        location: '',
        startDate,
        endDate: isCurrent ? 'Present' : endDate,
        current: isCurrent,
        bullets: [],
      };
      continue;
    }

    if (!current) {
      current = {
        id: uid('exp'),
        role: stripBulletPrefix(line),
        company: '',
        location: '',
        startDate: '',
        endDate: '',
        current: false,
        bullets: [],
      };
      continue;
    }

    if (!isBulletLine(line) && !current.company && line.length < 75 && current.bullets.length === 0) {
      const parts = line.split(/\s*[|·]\s*/).filter(Boolean);
      current.company = parts[0] || line;
      if (parts[1]) current.location = parts[1];
    } else {
      const clean = stripBulletPrefix(line);
      if (clean) current.bullets.push(clean);
    }
  }

  if (current) entries.push(current);
  return entries
    .filter((e) => e.role || e.company || e.bullets.length > 0)
    .map((e) => ({
      ...e,
      bullets: e.bullets.length > 0 ? e.bullets : [''],
    }));
}

function parseEducationLines(lines) {
  if (!lines.length) return [];
  const entries = [];
  let current = null;

  const isSchoolLine = (line) =>
    /university|college|institute|school|academy/i.test(line) &&
    !/bachelor|master|b\.?arch|b\.?tech|b\.?e\.?|m\.?tech|mba/i.test(line);
  const isDegreeLine = (line) =>
    /b\.?tech|b\.?e\.?|b\.?s\.?|b\.?sc|b\.?arch|m\.?tech|m\.?s\.?|m\.?sc|mba|bachelor|master|ph\.?d|diploma|course|certificate/i.test(
      line
    );

  for (const raw of lines) {
    const line = raw.trim();
    if (!line || isNoiseLine(line)) continue;

    const dateMatch = line.match(DATE_RANGE_REGEX);
    const yearBulletMatch = line.match(/^((?:19|20)\d{2})\s*[•·|]\s*(.+)$/);
    const pureDateLine = dateMatch && line.replace(DATE_RANGE_REGEX, '').trim().length <= 3;
    const gpaMatch = line.match(/(?:CGPA|GPA|Grade|Percentage)[:\s]*([0-9.]+\s*(?:\/\s*[0-9.]+|%)?)/i);

    if (pureDateLine && current) {
      current.startDate = dateMatch[1].trim();
      current.endDate = dateMatch[2].trim();
      continue;
    }

    if (yearBulletMatch && current && !current.school) {
      current.endDate = yearBulletMatch[1].trim();
      current.school = yearBulletMatch[2].trim();
      continue;
    }

    if (isSchoolLine(line)) {
      if (current) entries.push(current);
      current = {
        id: uid('edu'),
        degree: '',
        school: line.replace(DATE_RANGE_REGEX, '').trim(),
        location: '',
        startDate: dateMatch ? dateMatch[1].trim() : '',
        endDate: dateMatch ? dateMatch[2].trim() : '',
        gpa: gpaMatch ? gpaMatch[1].trim() : '',
        highlights: '',
      };
      continue;
    }

    if (isDegreeLine(line)) {
      if (current && !current.degree) {
        current.degree = line.replace(DATE_RANGE_REGEX, '').trim();
        if (dateMatch && !current.endDate) {
          current.startDate = dateMatch[1].trim();
          current.endDate = dateMatch[2].trim();
        }
      } else {
        if (current) entries.push(current);
        const cleaned = line
          .replace(DATE_RANGE_REGEX, '')
          .replace(/(?:CGPA|GPA|Grade)[:\s]*[0-9.]+\s*(?:\/\s*[0-9.]+|%)?/i, '')
          .replace(/[|·]+$/, '')
          .trim();
        const parts = cleaned.split(/\s*[|·\-–—]\s*/).filter(Boolean);
        current = {
          id: uid('edu'),
          degree: parts[0] || cleaned,
          school: parts[1] || '',
          location: parts[2] || '',
          startDate: dateMatch ? dateMatch[1].trim() : '',
          endDate: dateMatch ? dateMatch[2].trim() : '',
          gpa: gpaMatch ? gpaMatch[1].trim() : '',
          highlights: '',
        };
      }
      continue;
    }

    if (!current) {
      current = {
        id: uid('edu'),
        degree: stripBulletPrefix(line),
        school: '',
        location: '',
        startDate: dateMatch ? dateMatch[1].trim() : '',
        endDate: dateMatch ? dateMatch[2].trim() : '',
        gpa: gpaMatch ? gpaMatch[1].trim() : '',
        highlights: '',
      };
      continue;
    }

    if (gpaMatch && !current.gpa) {
      current.gpa = gpaMatch[1].trim();
    } else if (!current.school) {
      current.school = stripBulletPrefix(line).replace(DATE_RANGE_REGEX, '').trim();
    } else {
      const clean = stripBulletPrefix(line);
      current.highlights = current.highlights ? `${current.highlights}; ${clean}` : clean;
    }
  }

  if (current) entries.push(current);
  return entries.filter((e) => e.degree || e.school);
}

function parseProjectLines(lines) {
  if (!lines.length) return [];
  const entries = [];
  let current = null;

  for (const raw of lines) {
    const line = raw.trim();
    if (!line || isNoiseLine(line)) continue;

    if (!isBulletLine(line) && (!current || current.bullets.length > 0 || line.includes('|'))) {
      if (current) entries.push(current);
      const parts = line.split(/\s*[|—–]\s*/).filter(Boolean);
      current = {
        id: uid('proj'),
        name: parts[0] || line,
        tech: parts[1] || '',
        link: '',
        bullets: [],
      };
      continue;
    }

    if (current) {
      const clean = stripBulletPrefix(line);
      if (clean) current.bullets.push(clean);
    }
  }

  if (current) entries.push(current);
  return entries.map((p) => ({
    ...p,
    bullets: p.bullets.length > 0 ? p.bullets : [''],
  }));
}

function parseSkillLines(lines) {
  const joined = lines.filter((l) => !isNoiseLine(l)).map(stripBulletPrefix).join(', ');
  const rawItems = joined
    .split(/[,|•·/\n;]+/)
    .map((s) => s.replace(/^[A-Za-z\s]+:\s*/, '').trim())
    .filter((s) => s && s.length >= 2 && s.length <= 45);
  return Array.from(new Set(rawItems)).slice(0, 30);
}

function parseCertificationLines(lines) {
  const cleanLines = lines.map(stripBulletPrefix).filter((l) => l && !isNoiseLine(l));
  if (!cleanLines.length) return [];

  // Group multi-line registration/certification blocks if short lines without separator
  const results = [];
  for (const line of cleanLines) {
    if (results.length > 0 && /^(new\s+delhi|india|\d{4})$/i.test(line)) {
      results[results.length - 1].issuer = [results[results.length - 1].issuer, line]
        .filter(Boolean)
        .join(', ');
      continue;
    }
    const parts = line.split(/\s*[|·\-–—]\s*/).filter(Boolean);
    const dateMatch = line.match(/\b(19|20)\d{2}\b/);
    results.push({
      id: uid('cert'),
      name: parts[0] || line,
      issuer: parts[1] || '',
      date: dateMatch ? dateMatch[0] : parts[2] || '',
    });
  }
  return results.slice(0, 12);
}

function parseLanguageLines(lines) {
  const raw = lines
    .filter((l) => !isNoiseLine(l))
    .map(stripBulletPrefix)
    .join(', ')
    .split(/[,|•·\n;]+/)
    .map((s) => s.replace(/\(.*?\)/g, '').trim())
    .filter((s) => s && s.length >= 2 && s.length <= 28);
  return Array.from(new Set(raw)).slice(0, 10);
}

function parseInterestLines(lines) {
  const raw = lines
    .filter((l) => !isNoiseLine(l))
    .map(stripBulletPrefix)
    .join(', ')
    .split(/[,|•·\n;]+/)
    .map((s) => s.trim())
    .filter((s) => s && s.length >= 2 && s.length <= 32);
  return Array.from(new Set(raw))
    .slice(0, 10)
    .map((name) => ({ name, icon: 'Compass' }));
}

export function parseResumeTextToData(rawText, fileName = '') {
  const lines = String(rawText || '')
    .replace(/\r\n/g, '\n')
    .split('\n')
    .map((l) => l.trim())
    .filter((l) => l && !isNoiseLine(l));

  // Merge wrapped two-line section headings like "AWARDS &" + "WORKSHOPS"
  const mergedLines = [];
  for (let i = 0; i < lines.length; i += 1) {
    const cur = lines[i];
    const next = lines[i + 1];
    if (next && /^[A-Z\s]+&$/.test(cur) && /^[A-Z\s]+$/.test(next)) {
      mergedLines.push(`${cur} ${next}`);
      i += 1;
    } else {
      mergedLines.push(cur);
    }
  }

  const headerLines = [];
  const sections = {
    summary: [],
    experience: [],
    education: [],
    projects: [],
    skills: [],
    certifications: [],
    awards: [],
    languages: [],
    interests: [],
  };

  let activeSection = null;
  for (const line of mergedLines) {
    const matchedSection = SECTION_PATTERNS.find((s) => s.regex.test(line));
    if (matchedSection) {
      activeSection = matchedSection.key;
      continue;
    }
    if (!activeSection) {
      headerLines.push(line);
    } else {
      sections[activeSection].push(line);
    }
  }

  const personalParsed = parsePersonalHeader(headerLines, rawText);
  const experience = parseExperienceLines(sections.experience);
  const education = parseEducationLines(sections.education);
  const projects = parseProjectLines(sections.projects);
  const skills = parseSkillLines(sections.skills);
  const certifications = parseCertificationLines(sections.certifications);
  const awards = sections.awards.map(stripBulletPrefix).filter(Boolean);
  const languages = parseLanguageLines(sections.languages);
  const interests = parseInterestLines(sections.interests);
  const summary = sections.summary.map(stripBulletPrefix).join(' ').trim();

  const fallbackTitle = fileName
    ? fileName.replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' ').trim()
    : 'Imported Resume';

  return {
    ...structuredClone(EMPTY_RESUME),
    meta: {
      ...structuredClone(EMPTY_RESUME.meta),
      title: personalParsed.fullName
        ? `${personalParsed.fullName} — Resume`
        : fallbackTitle || 'Imported Resume',
      experienceMode: experience.length === 0 && education.length > 0 ? 'fresher' : 'experienced',
    },
    personal: {
      ...structuredClone(EMPTY_RESUME.personal),
      ...personalParsed,
    },
    summary,
    experience,
    education,
    projects,
    skills,
    certifications,
    languages,
    interests,
    customSection: {
      title: 'Awards & Workshops',
      items: awards,
    },
  };
}

export async function parseUploadedResumeFile(file) {
  if (!file) throw new Error('No file selected.');
  const lower = file.name.toLowerCase();

  if (lower.endsWith('.json')) {
    const text = await file.text();
    const { resume } = parseImportedJSON(text);
    return resume;
  }

  const isImage =
    file.type.startsWith('image/') ||
    /\.(png|jpe?g|webp|bmp|gif|tiff?)$/i.test(lower);

  let rawText = '';
  if (lower.endsWith('.pdf')) {
    rawText = await extractTextFromPdf(file);
  } else if (lower.endsWith('.docx')) {
    rawText = await extractTextFromDocx(file);
  } else if (isImage) {
    rawText = await extractTextFromImage(file);
  } else if (lower.endsWith('.txt')) {
    rawText = await file.text();
  } else {
    throw new Error('Please upload a PDF, DOCX, Image (PNG/JPG/WEBP), TXT, or JSON resume file.');
  }

  if (!rawText.trim()) {
    throw new Error('Could not extract text from this file. Please try another PDF, DOCX, Image, or TXT resume.');
  }

  return parseResumeTextToData(rawText, file.name);
}
