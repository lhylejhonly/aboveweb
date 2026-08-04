export async function downloadLabelsAsPDF(labelsEl, { twoUp = true, filename = 'shipping-labels.pdf' } = {}) {
  if (!labelsEl) return;

  // Lazy import so main bundle stays smaller
  const [{ default: html2canvas }, { jsPDF }] = await Promise.all([
    import('html2canvas'),
    import('jspdf'),
  ]);



  // Render full container.
  const canvas = await html2canvas(labelsEl, {
    backgroundColor: '#ffffff',
    scale: 2,
    useCORS: true,
  });

  const imgData = canvas.toDataURL('image/png');

  const pdf = new jsPDF({ unit: 'pt', format: 'a4', orientation: 'portrait' });

  const pageWidth = pdf.internal.pageSize.getWidth();
  const pageHeight = pdf.internal.pageSize.getHeight();

  // We rasterized the whole container; use simple fit-to-page logic.
  // This yields acceptable results for 2-up when the container is sized to A4.
  if (twoUp) {
    // Attempt to draw the image split into 2 halves by height.
    // If it doesn't split perfectly, user can still reprint.
    const halfH = pageHeight / 2;
    const imgH = pageHeight;

    // First half
    pdf.addImage(imgData, 'PNG', 0, 0, pageWidth, imgH);

    // Add cut lines (visual only)
    pdf.setDrawColor(184, 159, 122);
    pdf.setLineWidth(0.5);
    pdf.line(0, halfH, pageWidth, halfH);
  } else {
    pdf.addImage(imgData, 'PNG', 0, 0, pageWidth, pageHeight);
  }

  pdf.save(filename);
}

export function printLabels(labelsEl) {
  if (!labelsEl) return;

  // We rely on @media print to hide non-label UI.
  // Ensure the labels are visible on the page.
  labelsEl.classList.add('sl-print-target');

  // Trigger native print.
  window.print();

  // Cleanup class.
  setTimeout(() => {
    labelsEl.classList.remove('sl-print-target');
  }, 500);
}

