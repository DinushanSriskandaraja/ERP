export function getNextInvoiceNumber(lastNumber?: string): string {
  if (!lastNumber) {
    const randomInvNum = Math.floor(100000 + Math.random() * 900000);
    return `INV-${randomInvNum}`;
  }
  
  // Match a string ending with a sequence of digits and optional non-digits.
  // e.g. "INV-001" -> matches "INV-", "001", ""
  // e.g. "INV-100A" -> matches "INV-", "100", "A"
  const match = lastNumber.match(/^(.*?)(\d+)(\D*)$/);
  
  if (!match) {
    // If there are no digits at all, fallback
    return `${lastNumber}-1`;
  }
  
  const prefix = match[1];
  const numberStr = match[2];
  const suffix = match[3];
  
  const nextNumber = parseInt(numberStr, 10) + 1;
  // Pad with leading zeros to match the original string's length
  const paddedNextNumber = nextNumber.toString().padStart(numberStr.length, '0');
  
  return `${prefix}${paddedNextNumber}${suffix}`;
}
