/**
 * Opens the carrier-provided PDF in a separate, printable document. The popup
 * is created synchronously by the click handler so browsers do not block it.
 * Cross-origin PDFs cannot always be scripted; in that case the PDF still opens
 * in its own tab with the browser's native print control available.
 */
export function openWaybillForPrint(labelUrl, printWindow = null) {
  if (!labelUrl) throw new Error('The carrier did not return a waybill label URL.');

  const popup = printWindow ?? window.open('', '_blank');
  if (!popup) throw new Error('Your browser blocked the label window. Please allow popups and try again.');

  try {
    popup.opener = null;
    popup.document.title = 'J&T Express Waybill';
    popup.document.body.innerHTML = '';
    popup.document.body.style.margin = '0';
    popup.document.body.style.height = '100vh';

    const frame = popup.document.createElement('iframe');
    frame.title = 'Official J&T Express waybill';
    frame.src = labelUrl;
    frame.style.border = '0';
    frame.style.width = '100%';
    frame.style.height = '100%';
    frame.addEventListener('load', () => {
      // Same-origin carrier labels can open the print dialog automatically.
      // Access is safely denied for cross-origin PDFs, where the native viewer
      // remains open for printing or saving.
      try {
        frame.contentWindow?.focus();
        frame.contentWindow?.print();
      } catch {
        // Browser security policy prevents printing cross-origin documents.
      }
    });
    popup.document.body.appendChild(frame);
  } catch {
    // A PDF URL is still useful even when the popup document cannot be written.
    popup.location.assign(labelUrl);
  }

  return popup;
}

