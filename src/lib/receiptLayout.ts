export const RECEIPT_PAGE = {
  widthMm: 210,
  heightMm: 140,
  marginMm: 7,
} as const;

export const RECEIPT_CONTENT = {
  widthMm: RECEIPT_PAGE.widthMm - RECEIPT_PAGE.marginMm * 2,
  heightMm: RECEIPT_PAGE.heightMm - RECEIPT_PAGE.marginMm * 2,
} as const;

/** Fit only vertically, using one uniform scale so text and images keep their proportions. */
export function fitReceiptContent(viewport: HTMLElement, content: HTMLElement) {
  const availableHeight = viewport.getBoundingClientRect?.().height || viewport.clientHeight;
  if (!availableHeight) return;

  content.style.setProperty('--receipt-scale', '1');
  const renderedHeight = (scale: number) => content.getBoundingClientRect?.().height ?? content.scrollHeight * scale;
  if (renderedHeight(1) <= availableHeight) return;

  // Reflow at each candidate width, rather than retaining an unnecessarily small
  // first estimate after the wider content has freed up vertical space.
  let lower = 0;
  let upper = 1;
  for (let attempt = 0; attempt < 28; attempt += 1) {
    const scale = (lower + upper) / 2;
    content.style.setProperty('--receipt-scale', String(scale));
    if (renderedHeight(scale) <= availableHeight) lower = scale;
    else upper = scale;
  }
  content.style.setProperty('--receipt-scale', String(lower));
}

/** Center a rendered sheet on the PDF page without stretching either axis. */
export function getReceiptPdfPlacement(sourceWidth: number, sourceHeight: number) {
  if (sourceWidth <= 0 || sourceHeight <= 0) throw new Error('A imagem do recibo está vazia.');
  const scale = Math.min(RECEIPT_PAGE.widthMm / sourceWidth, RECEIPT_PAGE.heightMm / sourceHeight);
  const width = sourceWidth * scale;
  const height = sourceHeight * scale;
  return {
    x: (RECEIPT_PAGE.widthMm - width) / 2,
    y: (RECEIPT_PAGE.heightMm - height) / 2,
    width,
    height,
  };
}

export const RECEIPT_PRINT_CSS = `
  @page receipt-landscape {
    size: ${RECEIPT_PAGE.widthMm}mm ${RECEIPT_PAGE.heightMm}mm;
    margin: 0;
  }
  @media print {
    @page {
      size: ${RECEIPT_PAGE.widthMm}mm ${RECEIPT_PAGE.heightMm}mm;
      margin: 0;
    }
    html, body { margin: 0 !important; padding: 0 !important; }
    .print-receipts {
      page: receipt-landscape;
      width: ${RECEIPT_PAGE.widthMm}mm !important;
      min-width: 0 !important;
      padding: 0 !important;
    }
    .receipt-container {
      width: ${RECEIPT_PAGE.widthMm}mm !important;
      height: ${RECEIPT_PAGE.heightMm}mm !important;
      margin: 0 !important;
      break-after: page;
      break-inside: avoid;
    }
    .receipt-container:last-child { break-after: auto; }
  }
`;
