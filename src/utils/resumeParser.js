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

async function extractPhotoFromPdfPage(page, pageWidth, pageHeight) {
  try {
    const opList = await page.getOperatorList();
    const { OPS } = pdfjsLib;
    const imageOps = [OPS.paintImageXObject, OPS.paintJpegXObject, OPS.paintInlineImageXObject].filter(
      Boolean
    );

    const candidates = [];
    for (let i = 0; i < opList.fnArray.length; i += 1) {
      const fn = opList.fnArray[i];
      if (!imageOps.includes(fn)) continue;
      const args = opList.argsArray[i];
      let imgObj = null;

      if (fn === OPS.paintInlineImageXObject && args?.[0]) {
        imgObj = args[0];
      } else if (args?.[0]) {
        const objName = args[0];
        imgObj = await new Promise((resolve) => {
          let settled = false;
          const timer = setTimeout(() => {
            if (!settled) {
              settled = true;
              resolve(null);
            }
          }, 400);
          try {
            page.objs.get(objName, (obj) => {
              if (!settled) {
                settled = true;
                clearTimeout(timer);
                resolve(obj || null);
              }
            });
          } catch {
            if (!settled) {
              settled = true;
              clearTimeout(timer);
              resolve(null);
            }
          }
        });
      }

      if (!imgObj || !imgObj.width || !imgObj.height) continue;
      const w = imgObj.width;
      const h = imgObj.height;
      const aspect = w / h;
      // Skip tiny icons/bullets and huge full-page background scans
      if (w < 48 || h < 48) continue;
      if (aspect < 0.45 || aspect > 1.85) continue;
      if (w > pageWidth * 2.5 && h > pageHeight * 2.5) continue;
      candidates.push(imgObj);
    }

    for (const imgObj of candidates) {
      const canvas = document.createElement('canvas');
      canvas.width = imgObj.width;
      canvas.height = imgObj.height;
      const ctx = canvas.getContext('2d');
      if (!ctx) continue;

      if (imgObj.bitmap) {
        ctx.drawImage(imgObj.bitmap, 0, 0);
      } else if (imgObj.data) {
        const pixelCount = imgObj.width * imgObj.height;
        const rgba = new Uint8ClampedArray(pixelCount * 4);
        if (imgObj.data.length === pixelCount * 4) {
          rgba.set(imgObj.data);
        } else if (imgObj.data.length === pixelCount * 3) {
          for (let p = 0, q = 0; p < imgObj.data.length; p += 3, q += 4) {
            rgba[q] = imgObj.data[p];
            rgba[q + 1] = imgObj.data[p + 1];
            rgba[q + 2] = imgObj.data[p + 2];
            rgba[q + 3] = 255;
          }
        } else if (imgObj.data.length === pixelCount) {
          for (let p = 0, q = 0; p < imgObj.data.length; p += 1, q += 4) {
            const v = imgObj.data[p];
            rgba[q] = v;
            rgba[q + 1] = v;
            rgba[q + 2] = v;
            rgba[q + 3] = 255;
          }
        } else {
          continue;
        }
        ctx.putImageData(new ImageData(rgba, imgObj.width, imgObj.height), 0, 0);
      } else {
        continue;
      }

      const dataUrl = canvas.toDataURL('image/jpeg', 0.9);
      if (dataUrl && dataUrl.length > 500) {
        return dataUrl;
      }
    }
  } catch {
    return '';
  }
  return '';
}

async function extractTextFromPdf(file) {
  const buffer = await file.arrayBuffer();
  const pdf = await pdfjsLib.getDocument({ data: buffer }).promise;
  const pageTexts = [];
  let photoDataUrl = '';

  for (let pageNum = 1; pageNum <= pdf.numPages; pageNum += 1) {
    const page = await pdf.getPage(pageNum);
    const viewport = page.getViewport({ scale: 1 });
    if (pageNum === 1 && !photoDataUrl) {
      photoDataUrl = await extractPhotoFromPdfPage(page, viewport.width, viewport.height);
    }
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

  return { text: pageTexts.join('\n'), photoDataUrl };
}

async function extractTextFromDocx(file) {
  const arrayBuffer = await file.arrayBuffer();
  let photoDataUrl = '';
  const htmlResult = await mammoth.convertToHtml(
    { arrayBuffer },
    {
      convertImage: mammoth.images.imgElement((image) =>
        image.read('base64').then((imageBuffer) => {
          const src = `data:${image.contentType || 'image/png'};base64,${imageBuffer}`;
          if (!photoDataUrl && imageBuffer.length > 500) {
            photoDataUrl = src;
          }
          return { src };
        })
      ),
    }
  );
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

    if (lines.length > 0) return { text: lines.join('\n'), photoDataUrl };
  }

  const rawResult = await mammoth.extractRawText({ arrayBuffer });
  return { text: rawResult?.value || '', photoDataUrl };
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

      const colorCanvas = document.createElement('canvas');
      colorCanvas.width = img.width;
      colorCanvas.height = img.height;
      const colorCtx = colorCanvas.getContext('2d');
      colorCtx.drawImage(img, 0, 0);

      const canvas = document.createElement('canvas');
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext('2d');
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, w, h);
      ctx.filter = 'grayscale(100%)';
      ctx.drawImage(img, 0, 0, w, h);
      resolve({ canvas, colorCanvas, origWidth: img.width, origHeight: img.height, width: w, height: h, scale });
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      resolve(null);
    };
    img.src = url;
  });
}

function extractPortraitFromImageCanvas(pre, textBoxes) {
  try {
    if (!pre?.colorCanvas) return '';
    const { colorCanvas, origWidth, origHeight, scale } = pre;
    const ctx = colorCanvas.getContext('2d');
    if (!ctx || origWidth < 120 || origHeight < 120) return '';

    const searchMaxY = Math.floor(origHeight * 0.42);
    const cellSize = Math.max(8, Math.floor(Math.min(origWidth, origHeight) / 48));
    const cols = Math.floor(origWidth / cellSize);
    const rows = Math.floor(searchMaxY / cellSize);
    if (cols < 6 || rows < 4) return '';

    const imgData = ctx.getImageData(0, 0, origWidth, searchMaxY).data;

    // Convert OCR text boxes back to original image coordinates
    const origTextBoxes = (textBoxes || []).map((b) => ({
      x0: b.x0 / scale,
      y0: b.y0 / scale,
      x1: b.x1 / scale,
      y1: b.y1 / scale,
    }));

    const isCellText = (cx, cy) => {
      const x0 = cx * cellSize;
      const y0 = cy * cellSize;
      const x1 = x0 + cellSize;
      const y1 = y0 + cellSize;
      return origTextBoxes.some((b) => x0 < b.x1 && x1 > b.x0 && y0 < b.y1 && y1 > b.y0);
    };

    // Detect cells with rich photo-like pixel variation (not flat white/solid background)
    const active = Array.from({ length: rows }, () => Array(cols).fill(false));
    for (let r = 0; r < rows; r += 1) {
      for (let c = 0; c < cols; c += 1) {
        if (isCellText(c, r)) continue;
        let sumR = 0;
        let sumG = 0;
        let sumB = 0;
        let sumSq = 0;
        let count = 0;
        const startY = r * cellSize;
        const startX = c * cellSize;
        for (let y = startY; y < startY + cellSize; y += 2) {
          for (let x = startX; x < startX + cellSize; x += 2) {
            const idx = (y * origWidth + x) * 4;
            const rv = imgData[idx];
            const gv = imgData[idx + 1];
            const bv = imgData[idx + 2];
            const lum = 0.299 * rv + 0.587 * gv + 0.114 * bv;
            sumR += rv;
            sumG += gv;
            sumB += bv;
            sumSq += lum * lum;
            count += 1;
          }
        }
        if (count === 0) continue;
        const meanLum = (0.299 * sumR + 0.587 * sumG + 0.114 * sumB) / count;
        const variance = sumSq / count - meanLum * meanLum;
        // Photo cells have texture variance or warm/skin/photo tones (avoid pure white/pale bg)
        if (variance > 140 && meanLum < 245) {
          active[r][c] = true;
        }
      }
    }

    // Flood-fill largest connected component of photo cells in top area
    const visited = Array.from({ length: rows }, () => Array(cols).fill(false));
    let bestBox = null;
    let bestArea = 0;

    for (let r = 0; r < rows; r += 1) {
      for (let c = 0; c < cols; c += 1) {
        if (!active[r][c] || visited[r][c]) continue;
        const queue = [[r, c]];
        visited[r][c] = true;
        let minR = r;
        let maxR = r;
        let minC = c;
        let maxC = c;
        let cellCount = 0;

        while (queue.length > 0) {
          const [cr, cc] = queue.pop();
          cellCount += 1;
          if (cr < minR) minR = cr;
          if (cr > maxR) maxR = cr;
          if (cc < minC) minC = cc;
          if (cc > maxC) maxC = cc;

          for (const [dr, dc] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
            const nr = cr + dr;
            const nc = cc + dc;
            if (nr >= 0 && nr < rows && nc >= 0 && nc < cols && active[nr][nc] && !visited[nr][nc]) {
              visited[nr][nc] = true;
              queue.push([nr, nc]);
            }
          }
        }

        const boxW = (maxC - minC + 1) * cellSize;
        const boxH = (maxR - minR + 1) * cellSize;
        const aspect = boxW / Math.max(1, boxH);
        if (
          cellCount >= 12 &&
          boxW >= origWidth * 0.08 &&
          boxW <= origWidth * 0.42 &&
          boxH >= origHeight * 0.06 &&
          boxH <= origHeight * 0.35 &&
          aspect >= 0.5 &&
          aspect <= 1.65 &&
          cellCount > bestArea
        ) {
          bestArea = cellCount;
          bestBox = {
            x: Math.max(0, minC * cellSize),
            y: Math.max(0, minR * cellSize),
            w: Math.min(origWidth - minC * cellSize, boxW),
            h: Math.min(origHeight - minR * cellSize, boxH),
          };
        }
      }
    }

    if (!bestBox) return '';
    const cropCanvas = document.createElement('canvas');
    cropCanvas.width = bestBox.w;
    cropCanvas.height = bestBox.h;
    const cropCtx = cropCanvas.getContext('2d');
    cropCtx.drawImage(colorCanvas, bestBox.x, bestBox.y, bestBox.w, bestBox.h, 0, 0, bestBox.w, bestBox.h);
    const dataUrl = cropCanvas.toDataURL('image/jpeg', 0.92);
    return dataUrl.length > 500 ? dataUrl : '';
  } catch {
    return '';
  }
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
  const textBoxes = [];
  const blocks = result?.data?.blocks || [];
  let heightSum = 0;
  for (const block of blocks) {
    for (const para of block.paragraphs || []) {
      for (const line of para.lines || []) {
        for (const w of line.words || []) {
          const text = (w.text || '').trim();
          if (!text) continue;
          const isAlpha = /[A-Za-z]{2,}/.test(text);
          if (!isAlpha && (w.confidence ?? 100) < 40) continue;
          if (/^["'`|\\/_=~]+$/.test(text)) continue;
          const boxH = Math.max(8, (w.bbox?.y1 ?? 0) - (w.bbox?.y0 ?? 0));
          heightSum += boxH;
          if (w.bbox && isAlpha && (w.confidence ?? 0) >= 50) {
            textBoxes.push(w.bbox);
          }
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

  const photoDataUrl = extractPortraitFromImageCanvas(pre, textBoxes);

  if (rawItems.length > 0 && pre) {
    const avgH = heightSum / rawItems.length;
    const yTol = Math.max(8, Math.round(avgH * 0.5));
    const headerThresholdY = pre.height * 0.78;
    const headerItems = rawItems.filter((it) => it.y > headerThresholdY);
    const bodyItems = rawItems.filter((it) => it.y <= headerThresholdY);

    const lines = [];
    if (headerItems.length > 0) {
      lines.push(...groupItemsIntoLines(headerItems, yTol));
    }

    const splitX = detectColumnSplitX(bodyItems, pre.width);
    if (splitX !== null) {
      const leftItems = bodyItems.filter((it) => it.x + it.w / 2 < splitX);
      const rightItems = bodyItems.filter((it) => it.x + it.w / 2 >= splitX);
      const leftLines = groupItemsIntoLines(leftItems, yTol);
      const rightLines = groupItemsIntoLines(rightItems, yTol);
      lines.push(...leftLines, ...rightLines);
    } else {
      lines.push(...groupItemsIntoLines(bodyItems, yTol));
    }

    return { text: lines.join('\n'), photoDataUrl };
  }

  return { text: result?.data?.text || '', photoDataUrl };
}

const SECTION_PATTERNS = [
  {
    key: 'contact',
    regex: /^(?:contact(?:\s+(?:details|info|information))?|personal\s+(?:details|info|information))(?:\s*[:\-–—]\s*(.*))?$/i,
  },
  {
    key: 'summary',
    regex: /^(?:professional\s+summary|executive\s+summary|summary|profile|about(?:\s*me)?|objective|career\s+objective)(?:\s*[:\-–—]\s*(.*))?$/i,
  },
  {
    key: 'experience',
    regex: /^(?:(?:academic|professional|work|teaching|industry)\s*(?:&|and)?\s*)*(?:experience|employment\s+history|career\s+history|work\s+history|internships?)(?:\s*[:\-–—]\s*(.*))?$/i,
  },
  {
    key: 'education',
    regex: /^(?:education|academic\s+background|academic\s+qualifications|qualifications|academics)(?:\s*[:\-–—]\s*(.*))?$/i,
  },
  {
    key: 'projects',
    regex: /^(?:projects|key\s+projects|personal\s+projects|notable\s+projects|portfolio)(?:\s*[:\-–—]\s*(.*))?$/i,
  },
  {
    key: 'skills',
    regex: /^(?:skills|technical\s+skills|core\s+skills|core\s+competencies|competencies|technologies|tech\s+stack|tools|software)(?:\s*[:\-–—]\s*(.*))?$/i,
  },
  {
    key: 'certifications',
    regex: /^(?:certifications?|licenses?\s*&?\s*certifications?|credentials|registration|registrations?)(?:\s*[:\-–—]\s*(.*))?$/i,
  },
  {
    key: 'awards',
    regex: /^(?:awards?\s*(?:&|and)?\s*workshops?|awards?|honors?\s*(?:&|and)?\s*awards?|achievements?|workshops?)(?:\s*[:\-–—]\s*(.*))?$/i,
  },
  {
    key: 'languages',
    regex: /^(?:languages?|languages?\s+known)(?:\s*[:\-–—]\s*(.*))?$/i,
  },
  {
    key: 'interests',
    regex: /^(?:interests?|hobbies|hobbies\s*(?:&|and)?\s*interests?)(?:\s*[:\-–—]\s*(.*))?$/i,
  },
];

const DATE_RANGE_REGEX =
  /((?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Sept|Oct|Nov|Dec)[a-z]*\.?\s+\d{4}|\d{1,2}\/\d{4}|\d{4})\s*(?:[-–—to]+)\s*(Present|Current|Now|(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Sept|Oct|Nov|Dec)[a-z]*\.?\s+\d{4}|\d{1,2}\/\d{4}|\d{4})/i;

const TRAILING_YEAR_REGEX = /\s+\b((?:19|20)\d{2})\b\s*$/;

function stripBulletPrefix(line) {
  return line.replace(/^[•●▪▫◦‣⁃\-*+»›·.]+\s*/, '').trim();
}

function isBulletLine(line) {
  return /^[•●▪▫◦‣⁃\-*+»›·.]\s+/.test(line);
}

function isNoiseLine(line) {
  return (
    /^add\s*photo$/i.test(line) ||
    /page\s+\d+\s+of\s+\d+/i.test(line) ||
    /curriculum\s+vitae/i.test(line)
  );
}

function parsePersonalHeader(headerLines, contactLines, fullText) {
  const emailRegex = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g;
  const emailMatch = fullText.match(emailRegex);
  const phoneMatch = fullText.match(/(?:\+?\d{1,3}[\s.-]?)?(?:\(?\d{3,4}\)?[\s.-]?)?\d{3,5}[\s.-]?\d{4,5}/);
  const linkedinMatch = fullText.match(/(?:https?:\/\/)?(?:www\.)?linkedin\.com\/in\/[a-zA-Z0-9_.-]+/i);
  const githubMatch = fullText.match(/(?:https?:\/\/)?(?:www\.)?github\.com\/[a-zA-Z0-9_.-]+/i);
  const behanceMatch = fullText.match(/(?:https?:\/\/)?(?:www\.)?behance\.net\/[a-zA-Z0-9_.-]+/i);
  const dribbbleMatch = fullText.match(/(?:https?:\/\/)?(?:www\.)?dribbble\.com\/[a-zA-Z0-9_.-]+/i);
  const figmaMatch = fullText.match(/(?:https?:\/\/)?(?:www\.)?figma\.com\/@?[a-zA-Z0-9_.-]+/i);

  const combinedHeaderAndContact = [...headerLines, ...contactLines];
  const headerWithoutEmails = combinedHeaderAndContact
    .join('\n')
    .replace(emailRegex, ' ')
    .replace(/https?:\/\/(?:www\.)?(?:linkedin|github|behance|dribbble|figma)\.[a-z.]+\/[^\s]+/gi, ' ');
  const websiteMatch = headerWithoutEmails.match(
    /(?:https?:\/\/)?(?:www\.)?[a-zA-Z0-9-]+\.(?:dev|io|me|co|com|org|net|in|studio|design)(?:\/[^\s,|]*)?/i
  );

  const cleanHeaderLines = headerLines
    .map((l) => l.replace(/add\s*photo/gi, '').replace(/^["'`|\\/_=~]+\s*/, '').trim())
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
        /^[A-Za-z].*[A-Za-z]{2,}/.test(l)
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

  const regLine = combinedHeaderAndContact.find((l) => /registered|council\s+of\s+architecture|\bCOA\b/i.test(l));

  const locLine = combinedHeaderAndContact.find(
    (l) =>
      (/^[A-Za-z\s]+,\s*[A-Za-z\s]{2,}(?:\s+\d{5,6})?$/.test(l) ||
        /,\s*[A-Z]{2}\b|India|USA|UK|Canada|Remote|Ahmedabad|Gujarat|Bangalore|Bengaluru|Mumbai|Delhi|Pune|Hyderabad|Chennai|San Francisco|New York|London/i.test(
          l
        )) &&
      !l.includes('@') &&
      !/mobile|phone|tel/i.test(l) &&
      !/council\s+of\s+architecture/i.test(l)
  );

  let location = '';
  if (locLine) {
    const parts = locLine
      .split(/[|•·]/)
      .map((p) => p.trim())
      .filter((p) => p && !p.includes('@') && !/http|linkedin|github/i.test(p));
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
    behance: behanceMatch ? behanceMatch[0].replace(/^https?:\/\//i, '') : '',
    dribbble: dribbbleMatch ? dribbbleMatch[0].replace(/^https?:\/\//i, '') : '',
    figma: figmaMatch ? figmaMatch[0].replace(/^https?:\/\//i, '') : '',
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
    id: p.id,
    name: p.name,
    tech: p.tech,
    link: p.link,
    description: p.bullets.join(' ').trim(),
  }));
}

function parseSkillLines(lines) {
  const joined = lines.filter((l) => !isNoiseLine(l)).map(stripBulletPrefix).join(', ');
  const rawItems = joined
    .split(/[,|•·;\n]+|\s+\/\s+/)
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
      year: dateMatch ? dateMatch[0] : parts[2] || '',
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

export function parseResumeTextToData(rawText, fileName = '', photoDataUrl = '') {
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
    contact: [],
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
    let matchedKey = null;
    let inlineContent = '';
    for (const sec of SECTION_PATTERNS) {
      const m = line.match(sec.regex);
      if (m) {
        matchedKey = sec.key;
        inlineContent = (m[1] || '').trim();
        break;
      }
    }
    if (matchedKey) {
      activeSection = matchedKey;
      if (inlineContent) {
        sections[activeSection].push(inlineContent);
      }
      continue;
    }
    if (!activeSection) {
      headerLines.push(line);
    } else {
      sections[activeSection].push(line);
    }
  }

  const personalParsed = parsePersonalHeader(headerLines, sections.contact, rawText);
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
      jobTitle: personalParsed.jobTitle || experience[0]?.role || '',
      photo: {
        ...structuredClone(EMPTY_RESUME.personal.photo),
        dataUrl: photoDataUrl || '',
        enabled: true,
      },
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
      items: awards.map((item) => ({
        id: uid('cust'),
        title: item,
        subtitle: '',
        description: '',
      })),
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
  let photoDataUrl = '';
  if (lower.endsWith('.pdf')) {
    const extracted = await extractTextFromPdf(file);
    rawText = extracted.text;
    photoDataUrl = extracted.photoDataUrl;
  } else if (lower.endsWith('.docx')) {
    const extracted = await extractTextFromDocx(file);
    rawText = extracted.text;
    photoDataUrl = extracted.photoDataUrl;
  } else if (isImage) {
    const extracted = await extractTextFromImage(file);
    rawText = extracted.text;
    photoDataUrl = extracted.photoDataUrl;
  } else if (lower.endsWith('.txt')) {
    rawText = await file.text();
  } else {
    throw new Error('Please upload a PDF, DOCX, Image (PNG/JPG/WEBP), TXT, or JSON resume file.');
  }

  if (!rawText.trim()) {
    throw new Error('Could not extract text from this file. Please try another PDF, DOCX, Image, or TXT resume.');
  }

  return parseResumeTextToData(rawText, file.name, photoDataUrl);
}
