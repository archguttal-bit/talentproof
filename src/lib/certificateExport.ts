import html2canvas from "html2canvas";
import jsPDF from "jspdf";

export async function exportCertificate(
  element: HTMLElement,
  filename = "certificate"
): Promise<void> {
  const originalStyle = element.style.cssText;
  const originalPosition = element.style.position;
  const originalLeft = element.style.left;
  const originalTop = element.style.top;
  const originalOpacity = element.style.opacity;
  const originalPointerEvents = element.style.pointerEvents;

  try {
    element.style.position = "fixed";
    element.style.left = "0";
    element.style.top = "0";
    element.style.opacity = "1";
    element.style.pointerEvents = "none";
    element.style.zIndex = "9999";

    await new Promise((resolve) => setTimeout(resolve, 100));

    const canvas = await html2canvas(element, {
      scale: 3,
      useCORS: true,
      allowTaint: false,
      backgroundColor: null,
      logging: false,
      windowWidth: element.scrollWidth,
      windowHeight: element.scrollHeight,
    });

    element.style.cssText = originalStyle;

    const imgData = canvas.toDataURL("image/png");
    const pdf = new jsPDF({
      orientation: "landscape",
      unit: "px",
      format: "a4",
    });

    const pdfWidth = pdf.internal.pageSize.getWidth();
    const pdfHeight = pdf.internal.pageSize.getHeight();

    pdf.addImage(imgData, "PNG", 0, 0, pdfWidth, pdfHeight, undefined, "FAST");

    pdf.save(`${filename}-talentproof.pdf`);
  } catch (error) {
    element.style.cssText = originalStyle;
    throw error;
  }
}
