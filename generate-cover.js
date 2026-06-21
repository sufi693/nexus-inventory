const { Document, Packer, Paragraph, TextRun, AlignmentType, Table, TableRow, TableCell, WidthType, BorderStyle } = require('docx');
const fs = require('fs');

const noBorder = { style: BorderStyle.NONE, size: 0, color: "FFFFFF" };
const noBorders = { top: noBorder, bottom: noBorder, left: noBorder, right: noBorder };

function nameRow(name, roll) {
  return new TableRow({
    children: [
      new TableCell({
        borders: noBorders,
        width: { size: 5000, type: WidthType.DXA },
        children: [new Paragraph({
          alignment: AlignmentType.RIGHT,
          spacing: { after: 60 },
          children: [new TextRun({ text: name, size: 24, font: "Arial" })]
        })]
      }),
      new TableCell({
        borders: noBorders,
        width: { size: 4360, type: WidthType.DXA },
        children: [new Paragraph({
          alignment: AlignmentType.LEFT,
          spacing: { after: 60 },
          children: [new TextRun({ text: roll, size: 24, font: "Arial", color: "444444" })]
        })]
      })
    ]
  });
}

const doc = new Document({
  styles: {
    default: { document: { run: { font: "Arial", size: 24 } } }
  },
  sections: [{
    properties: {
      page: {
        size: { width: 12240, height: 15840 },
        margin: { top: 1440, right: 1440, bottom: 1440, left: 1440 }
      }
    },
    children: [
      new Paragraph({ spacing: { before: 2000 }, children: [] }),

      // Title
      new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { after: 300 },
        children: [new TextRun({ text: "Project Report", bold: true, size: 60, color: "1E3A5F", font: "Arial" })]
      }),

      // Subtitle
      new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { after: 120 },
        children: [new TextRun({ text: "Deployment of a Small-Scale Dynamic Website", size: 30, color: "2563EB", font: "Arial" })]
      }),
      new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { after: 300 },
        children: [new TextRun({ text: "using Kubernetes", size: 30, color: "2563EB", font: "Arial" })]
      }),

      // App name
      new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { after: 800 },
        children: [new TextRun({ text: "Nexus Inventory — Inventory Management System", size: 26, italics: true, color: "666666", font: "Arial" })]
      }),

      // Course label
      new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { after: 80 },
        children: [new TextRun({ text: "Course: Cloud Computing Fundamentals", bold: true, size: 26, font: "Arial" })]
      }),

      // Semester
      new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { after: 200 },
        children: [new TextRun({ text: "Semester: Spring 2026", size: 24, font: "Arial", color: "444444" })]
      }),

      // Divider line
      new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { after: 200 },
        border: { bottom: { style: BorderStyle.SINGLE, size: 6, color: "2563EB", space: 8 } },
        children: []
      }),

      // "Submitted By" label
      new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { before: 200, after: 300 },
        children: [new TextRun({ text: "Submitted By", bold: true, size: 24, font: "Arial", color: "1E3A5F" })]
      }),

      // Names table
      new Table({
        width: { size: 9360, type: WidthType.DXA },
        columnWidths: [5000, 4360],
        rows: [
          nameRow("Sufyan Ahmed", "23SP-090-CS"),
          nameRow("Muhammad Anshal", "23SP-073-CS"),
          nameRow("Abdul Rafay", "23SP-098-CS"),
          nameRow("Abdul Samad", "23SP-091-CS"),
        ]
      }),

      // Spacing
      new Paragraph({ spacing: { before: 600 }, children: [] }),

      // Date
      new Paragraph({
        alignment: AlignmentType.CENTER,
        children: [new TextRun({ text: "Date: 17 June 2026", size: 24, font: "Arial", color: "444444" })]
      }),
    ]
  }]
});

Packer.toBuffer(doc).then(buffer => {
  fs.writeFileSync("D:\\cloud project\\Cover_Page.docx", buffer);
  console.log("Cover page saved: Cover_Page.docx");
});
