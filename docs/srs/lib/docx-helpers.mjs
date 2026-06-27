import {
  Paragraph, TextRun, ImageRun, HeadingLevel, AlignmentType,
  PageOrientation,
} from "docx";
import { readPngSize } from "./png-size.mjs";

// A4 in twips; margins 1 inch (1440 twips) all sides.
const A4_SHORT = 11906, A4_LONG = 16838, MARGIN = 1440;
const M = { top: MARGIN, right: MARGIN, bottom: MARGIN, left: MARGIN };

export const PAGE = {
  portrait: { size: { orientation: PageOrientation.PORTRAIT, width: A4_SHORT, height: A4_LONG }, margin: M },
  landscape: { size: { orientation: PageOrientation.LANDSCAPE, width: A4_SHORT, height: A4_LONG }, margin: M },
};

// Usable area in 96-dpi pixels = (page - 2*margin) twips / 1440 * 96.
const twToPx = (tw) => Math.floor((tw - 2 * MARGIN) / 1440 * 96);
export const USABLE_PX = {
  portrait: twToPx(A4_SHORT),   // 601
  landscape: twToPx(A4_LONG),   // 930
};
const USABLE_H_PX = {
  portrait: twToPx(A4_LONG),    // 930
  landscape: twToPx(A4_SHORT),  // 601
};

export function fitDims(pngW, pngH, orientation) {
  const maxW = USABLE_PX[orientation], maxH = USABLE_H_PX[orientation];
  let width = maxW, height = Math.round(maxW * pngH / pngW);
  if (height > maxH) { height = maxH; width = Math.round(maxH * pngW / pngH); }
  return { width, height };
}

export function fitImage(buffer, orientation) {
  const { width, height } = readPngSize(buffer);
  const dims = fitDims(width, height, orientation);
  return new Paragraph({
    alignment: AlignmentType.CENTER,
    children: [new ImageRun({ type: "png", data: buffer, transformation: dims })],
  });
}

export const h1 = (t) => new Paragraph({ text: t, heading: HeadingLevel.HEADING_1 });
export const h2 = (t) => new Paragraph({ text: t, heading: HeadingLevel.HEADING_2 });
export const h3 = (t) => new Paragraph({ text: t, heading: HeadingLevel.HEADING_3 });
export const para = (t) => new Paragraph({ children: [new TextRun(t)], spacing: { after: 120 } });
export const caption = (t) => new Paragraph({
  alignment: AlignmentType.CENTER,
  children: [new TextRun({ text: t, italics: true, size: 18 })],
  spacing: { after: 200 },
});
