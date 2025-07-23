import { writeFileSync } from "fs";
import { html as htmlToPdf } from "html-pdf-node";

export const convertResumeToPDF = async (aiFormattedResume) => {
  const html = `
    <html>
    <head>
      <style>
        body { font-family: Arial; padding: 20px; }
        h1, h2 { color: #444; }
        p { line-height: 1.6; }
      </style>
    </head>
    <body>
      <div>
        ${aiFormattedResume.replace(/\n/g, "<br>")}
      </div>
    </body>
    </html>
  `;

  const file = { content: html };
  const options = { format: "A4" };
  const pdfBuffer = await htmlToPdf.generatePdf(file, options);

  // Optional: save it
  writeFileSync("final-resume.pdf", pdfBuffer);

  return pdfBuffer;
};
