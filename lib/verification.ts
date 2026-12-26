export const IDENTITY_BUCKET = "identity-documents";
export const MAX_IDENTITY_FILE_BYTES = 2 * 1024 * 1024; // 2 MB per side (keeps front+back under Vercel's 4.5 MB body limit)

export const DOCUMENT_TYPES = ["AADHAAR", "PAN", "VOTER_ID", "PASSPORT"] as const;
export type IdentityDocumentType = (typeof DOCUMENT_TYPES)[number];

export const VERIFICATION_STATUSES = [
  "UNVERIFIED",
  "PENDING",
  "APPROVED",
  "REJECTED",
] as const;
export type VerificationStatus = (typeof VERIFICATION_STATUSES)[number];

export interface DocumentTypeMeta {
  id: IdentityDocumentType;
  label: string;
  shortLabel: string;
  placeholder: string;
  formatHint: string;
  requiresBack: boolean;
}

export const DOCUMENT_TYPE_META: Record<IdentityDocumentType, DocumentTypeMeta> = {
  AADHAAR: {
    id: "AADHAAR",
    label: "Aadhaar Card",
    shortLabel: "Aadhaar",
    placeholder: "1234 5678 9012",
    formatHint: "12-digit numeric UIDAI number",
    requiresBack: true,
  },
  PAN: {
    id: "PAN",
    label: "PAN Card",
    shortLabel: "PAN",
    placeholder: "ABCDE1234F",
    formatHint: "10 characters: 5 letters, 4 digits, 1 letter",
    requiresBack: false,
  },
  VOTER_ID: {
    id: "VOTER_ID",
    label: "Voter ID Card (EPIC)",
    shortLabel: "Voter ID",
    placeholder: "ABC1234567",
    formatHint: "10 characters: 3 letters followed by 7 digits",
    requiresBack: true,
  },
  PASSPORT: {
    id: "PASSPORT",
    label: "Passport",
    shortLabel: "Passport",
    placeholder: "A1234567",
    formatHint: "6–12 uppercase letters or digits",
    requiresBack: false,
  },
};

export function normalizeDocumentNumber(
  docType: IdentityDocumentType,
  raw: string,
): string {
  const cleaned = raw.trim().toUpperCase().replace(/[\s-]+/g, "");
  if (docType === "AADHAAR") {
    return cleaned.replace(/[^0-9]/g, "");
  }
  return cleaned.replace(/[^A-Z0-9]/g, "");
}

export function validateDocumentNumber(
  docType: IdentityDocumentType,
  raw: string,
): { valid: boolean; normalized: string; error?: string } {
  const normalized = normalizeDocumentNumber(docType, raw);
  switch (docType) {
    case "AADHAAR":
      if (!/^[2-9]\d{11}$/.test(normalized)) {
        return {
          valid: false,
          normalized,
          error: "Enter a valid 12-digit Aadhaar number (cannot start with 0 or 1).",
        };
      }
      return { valid: true, normalized };
    case "PAN":
      if (!/^[A-Z]{5}\d{4}[A-Z]$/.test(normalized)) {
        return {
          valid: false,
          normalized,
          error: "Enter a valid 10-character PAN (e.g. ABCDE1234F).",
        };
      }
      return { valid: true, normalized };
    case "VOTER_ID":
      if (!/^[A-Z]{3}\d{7}$/.test(normalized)) {
        return {
          valid: false,
          normalized,
          error: "Enter a valid 10-character Voter ID / EPIC (e.g. ABC1234567).",
        };
      }
      return { valid: true, normalized };
    case "PASSPORT":
      if (!/^[A-Z0-9]{6,12}$/.test(normalized)) {
        return {
          valid: false,
          normalized,
          error: "Enter a valid passport number (6–12 letters or digits).",
        };
      }
      return { valid: true, normalized };
  }
}

export function maskDocumentNumber(
  docType: IdentityDocumentType,
  raw: string,
): string {
  const n = normalizeDocumentNumber(docType, raw);
  if (!n) return "";
  if (docType === "AADHAAR") {
    const tail = n.slice(-4);
    return `XXXX XXXX ${tail}`;
  }
  if (docType === "PAN") {
    if (n.length < 5) return "X".repeat(n.length);
    return `XXXXX${n.slice(5, 9)}${n.slice(9)}`;
  }
  if (docType === "VOTER_ID") {
    return `${n.slice(0, 3)}XXXX${n.slice(-3)}`;
  }
  const tail = n.slice(-3);
  return `${"X".repeat(Math.max(3, n.length - 3))}${tail}`;
}

export type VerifiedFileKind = "png" | "jpg" | "webp" | "pdf";

export function sniffIdentityFile(
  bytes: Uint8Array,
): { kind: VerifiedFileKind; mime: string; ext: string } | null {
  if (
    bytes.length >= 8 &&
    bytes[0] === 0x89 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x4e &&
    bytes[3] === 0x47
  ) {
    return { kind: "png", mime: "image/png", ext: "png" };
  }
  if (
    bytes.length >= 3 &&
    bytes[0] === 0xff &&
    bytes[1] === 0xd8 &&
    bytes[2] === 0xff
  ) {
    return { kind: "jpg", mime: "image/jpeg", ext: "jpg" };
  }
  if (
    bytes.length >= 12 &&
    bytes[0] === 0x52 &&
    bytes[1] === 0x49 &&
    bytes[2] === 0x46 &&
    bytes[3] === 0x46 &&
    bytes[8] === 0x57 &&
    bytes[9] === 0x45 &&
    bytes[10] === 0x42 &&
    bytes[11] === 0x50
  ) {
    return { kind: "webp", mime: "image/webp", ext: "webp" };
  }
  if (
    bytes.length >= 5 &&
    bytes[0] === 0x25 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x44 &&
    bytes[3] === 0x46 &&
    bytes[4] === 0x2d
  ) {
    return { kind: "pdf", mime: "application/pdf", ext: "pdf" };
  }
  return null;
}

export function isVerificationApproved(status?: string | null): boolean {
  return String(status || "").toUpperCase() === "APPROVED";
}
