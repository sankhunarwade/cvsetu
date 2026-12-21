import {
  AlignmentType,
  BorderStyle,
  Document,
  Packer,
  Paragraph,
  TabStopPosition,
  TabStopType,
  TextRun,
} from 'docx';
import { saveAs } from 'file-saver';

function cleanHex(hex) {
  return (hex || '#f97316').replace('#', '').toUpperCase();
}

function sectionHeading(title, accentHex) {
  return new Paragraph({
    keepNext: true,
    keepLines: true,
    spacing: { before: 220, after: 80 },
    border: {
      bottom: {
        color: accentHex,
        space: 4,
        style: BorderStyle.SINGLE,
        size: 8,
      },
    },
    children: [
      new TextRun({
        text: title.toUpperCase(),
        bold: true,
        size: 21,
        color: accentHex,
        font: 'Calibri',
      }),
    ],
  });
}

export async function exportResumeDOCX(resume, accentColor = '#f97316') {
  const accent = cleanHex(accentColor);
  const { personal, summary, experience, education, projects, skills, certifications, languages, customSection } =
    resume;

  const children = [];

  // Name
  children.push(
    new Paragraph({
      spacing: { after: 40 },
      children: [
        new TextRun({
          text: personal?.fullName || 'Your Name',
          bold: true,
          size: 36,
          color: '0F172A',
          font: 'Calibri',
        }),
      ],
    })
  );

  // Job Title
  if (personal?.jobTitle) {
    children.push(
      new Paragraph({
        spacing: { after: 60 },
        children: [
          new TextRun({
            text: personal.jobTitle,
            bold: true,
            size: 23,
            color: accent,
            font: 'Calibri',
          }),
        ],
      })
    );
  }

  // Contact Line
  const contacts = [
    personal?.email,
    personal?.phone,
    personal?.location,
    personal?.website,
    personal?.linkedin,
    personal?.github,
  ].filter(Boolean);

  if (contacts.length > 0) {
    children.push(
      new Paragraph({
        spacing: { after: 140 },
        children: [
          new TextRun({
            text: contacts.join('  |  '),
            size: 19,
            color: '475569',
            font: 'Calibri',
          }),
        ],
      })
    );
  }

  // Summary
  if (summary?.trim()) {
    children.push(sectionHeading('Professional Summary', accent));
    children.push(
      new Paragraph({
        spacing: { after: 100 },
        children: [
          new TextRun({
            text: summary.trim(),
            size: 21,
            color: '1E293B',
            font: 'Calibri',
          }),
        ],
      })
    );
  }

  // Work Experience
  if (Array.isArray(experience) && experience.length > 0) {
    children.push(sectionHeading('Work Experience', accent));
    for (const exp of experience) {
      const dateStr = [exp.startDate, exp.current ? 'Present' : exp.endDate].filter(Boolean).join(' – ');
      children.push(
        new Paragraph({
          keepNext: true,
          keepLines: true,
          spacing: { before: 100, after: 30 },
          tabStops: [{ type: TabStopType.RIGHT, position: TabStopPosition.MAX }],
          children: [
            new TextRun({
              text: exp.role || 'Role',
              bold: true,
              size: 22,
              color: '0F172A',
              font: 'Calibri',
            }),
            exp.company
              ? new TextRun({
                  text: ` — ${exp.company}`,
                  bold: true,
                  size: 22,
                  color: '334155',
                  font: 'Calibri',
                })
              : new TextRun(''),
            dateStr
              ? new TextRun({
                  text: `\t${dateStr}`,
                  size: 19,
                  color: '64748B',
                  font: 'Calibri',
                })
              : new TextRun(''),
          ],
        })
      );

      if (exp.location) {
        children.push(
          new Paragraph({
            keepNext: true,
            keepLines: true,
            spacing: { after: 40 },
            children: [
              new TextRun({
                text: exp.location,
                italics: true,
                size: 19,
                color: '64748B',
                font: 'Calibri',
              }),
            ],
          })
        );
      }

      const bullets = (exp.bullets || []).filter((b) => b.trim());
      for (const b of bullets) {
        children.push(
          new Paragraph({
            keepLines: true,
            bullet: { level: 0 },
            spacing: { after: 35 },
            children: [
              new TextRun({
                text: b.trim(),
                size: 20,
                color: '334155',
                font: 'Calibri',
              }),
            ],
          })
        );
      }
    }
  }

  // Projects
  if (Array.isArray(projects) && projects.length > 0) {
    children.push(sectionHeading('Projects', accent));
    for (const proj of projects) {
      children.push(
        new Paragraph({
          keepNext: true,
          keepLines: true,
          spacing: { before: 80, after: 25 },
          tabStops: [{ type: TabStopType.RIGHT, position: TabStopPosition.MAX }],
          children: [
            new TextRun({
              text: proj.name || 'Project',
              bold: true,
              size: 21,
              color: '0F172A',
              font: 'Calibri',
            }),
            proj.tech
              ? new TextRun({
                  text: ` (${proj.tech})`,
                  size: 20,
                  color: '64748B',
                  font: 'Calibri',
                })
              : new TextRun(''),
            proj.link
              ? new TextRun({
                  text: `\t${proj.link}`,
                  size: 19,
                  color: accent,
                  font: 'Calibri',
                })
              : new TextRun(''),
          ],
        })
      );
      if (proj.description) {
        children.push(
          new Paragraph({
            keepLines: true,
            spacing: { after: 50 },
            children: [
              new TextRun({
                text: proj.description,
                size: 20,
                color: '334155',
                font: 'Calibri',
              }),
            ],
          })
        );
      }
    }
  }

  // Education
  if (Array.isArray(education) && education.length > 0) {
    children.push(sectionHeading('Education', accent));
    for (const edu of education) {
      const dateStr = [edu.startDate, edu.endDate].filter(Boolean).join(' – ');
      children.push(
        new Paragraph({
          spacing: { before: 70, after: 25 },
          tabStops: [{ type: TabStopType.RIGHT, position: TabStopPosition.MAX }],
          children: [
            new TextRun({
              text: edu.degree || 'Degree',
              bold: true,
              size: 21,
              color: '0F172A',
              font: 'Calibri',
            }),
            edu.school
              ? new TextRun({
                  text: `, ${edu.school}`,
                  size: 21,
                  color: '334155',
                  font: 'Calibri',
                })
              : new TextRun(''),
            dateStr
              ? new TextRun({
                  text: `\t${dateStr}`,
                  size: 19,
                  color: '64748B',
                  font: 'Calibri',
                })
              : new TextRun(''),
          ],
        })
      );
      if (edu.gpa || edu.highlights) {
        children.push(
          new Paragraph({
            spacing: { after: 40 },
            children: [
              new TextRun({
                text: [edu.gpa ? `GPA: ${edu.gpa}` : '', edu.highlights].filter(Boolean).join(' · '),
                size: 19,
                color: '475569',
                font: 'Calibri',
              }),
            ],
          })
        );
      }
    }
  }

  // Skills
  if (Array.isArray(skills) && skills.length > 0) {
    children.push(sectionHeading('Skills', accent));
    children.push(
      new Paragraph({
        spacing: { after: 80 },
        children: [
          new TextRun({
            text: skills.join('  •  '),
            size: 20,
            color: '1E293B',
            font: 'Calibri',
          }),
        ],
      })
    );
  }

  // Certifications & Languages
  if ((Array.isArray(certifications) && certifications.length > 0) || (Array.isArray(languages) && languages.length > 0)) {
    children.push(sectionHeading('Certifications & Languages', accent));
    for (const cert of certifications || []) {
      children.push(
        new Paragraph({
          spacing: { after: 40 },
          children: [
            new TextRun({ text: cert.name, bold: true, size: 20, color: '0F172A', font: 'Calibri' }),
            new TextRun({
              text: `${cert.issuer ? ` — ${cert.issuer}` : ''}${cert.year ? ` (${cert.year})` : ''}`,
              size: 20,
              color: '475569',
              font: 'Calibri',
            }),
          ],
        })
      );
    }
    if (Array.isArray(languages) && languages.length > 0) {
      children.push(
        new Paragraph({
          spacing: { after: 60 },
          children: [
            new TextRun({ text: 'Languages: ', bold: true, size: 20, color: '0F172A', font: 'Calibri' }),
            new TextRun({ text: languages.join(', '), size: 20, color: '334155', font: 'Calibri' }),
          ],
        })
      );
    }
  }

  // Custom Section
  if (Array.isArray(customSection?.items) && customSection.items.length > 0) {
    children.push(sectionHeading(customSection.title || 'Additional Information', accent));
    for (const item of customSection.items) {
      children.push(
        new Paragraph({
          spacing: { after: 40 },
          alignment: AlignmentType.LEFT,
          children: [
            new TextRun({ text: item.title, bold: true, size: 20, color: '0F172A', font: 'Calibri' }),
            item.subtitle
              ? new TextRun({ text: ` (${item.subtitle})`, size: 19, color: '64748B', font: 'Calibri' })
              : new TextRun(''),
            item.description
              ? new TextRun({ text: ` — ${item.description}`, size: 20, color: '334155', font: 'Calibri' })
              : new TextRun(''),
          ],
        })
      );
    }
  }

  const doc = new Document({
    sections: [
      {
        properties: {
          page: {
            margin: { top: 720, right: 720, bottom: 720, left: 720 },
          },
        },
        children,
      },
    ],
  });

  const blob = await Packer.toBlob(doc);
  const rawName = (resume.personal?.fullName || resume.meta?.title || 'Resume').trim();
  const safeName = rawName
    .replace(/[^a-z0-9]+/gi, '_')
    .replace(/(^_|_$)/g, '');
  saveAs(blob, `${safeName || 'Resume'}_CVSetu.docx`);
}
