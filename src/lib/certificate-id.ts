export function generateCertificateId(): string {
  const year = new Date().getFullYear();
  const serial = Math.floor(100000 + Math.random() * 900000);
  return `TP-${year}-${serial}`;
}
