import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { STATUS } from "./ENUM";

const ALLOWED_SCHEMES = ["https:"];

export const ALLOWED_DOCUMENT_EXTENSIONS: string[] = [
  ".pdf",
  ".doc",
  ".docx",
  ".jpg",
  ".jpeg",
  ".png",
  ".xls",
  ".xlsx",
  ".csv",
  ".txt",
];

export const ALLOWED_BLOB_TYPES = new Set([
  "application/pdf",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "image/jpeg",
  "image/png",
  "application/vnd.ms-excel",
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  "text/csv",
  "text/plain",
]);

const ALLOWED_ZIP_BLOB_TYPES = new Set([
  "application/zip",
  "application/x-zip-compressed",
  "application/octet-stream",
]);

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatToRupees(
  amount: number | string | undefined,
  withSymbol = true,
  withDecimal = true
): string {
  if (amount === undefined || amount === null || amount === "") {
    return withSymbol ? "₹ 0.00" : "0.00";
  }

  const numericAmount = typeof amount === "string" ? parseFloat(amount) : amount;
  if (isNaN(numericAmount)) return withSymbol ? "₹ 0.00" : "0.00";

  const fixed = numericAmount.toFixed(2);
  const [intPart, decimalPart] = fixed.split(".");
  const formattedInt = Number(intPart).toLocaleString("en-IN");
  const result = withDecimal ? `${formattedInt}.${decimalPart}` : formattedInt;
  return withSymbol ? `₹ ${result}` : result;
}

export function formatCamelCase(text: string) {
  return text.replace(/([a-z])([A-Z])/g, "$1 $2").replace(/^./, (str) => str.toUpperCase());
}

export function detectUsernameType(username: string): "email" | "mobile" | "invalid" {
  if (!username) return "invalid";

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  const mobileRegex = /^[6-9]\d{9}$/; // adjust if you want international

  if (emailRegex.test(username)) return "email";
  if (mobileRegex.test(username)) return "mobile";

  return "invalid";
}

function isValidSignedUrl(url: string): boolean {
  try {
    const parsed = new URL(url);
    return ALLOWED_SCHEMES.includes(parsed.protocol);
  } catch {
    return false;
  }
}

export async function downloadFileWithLink(signedUrl: string, fileName?: string): Promise<void> {
  if (!signedUrl) {
    throw new Error("No URL provided.");
  }

  // 1. Validate URL scheme — blocks javascript:/data: injection
  if (!isValidSignedUrl(signedUrl)) {
    throw new Error("Invalid or disallowed URL scheme.");
  }

  // 2. Sanitize filename — blocks path traversal
  const safeFileName = (fileName || "file").replace(/[^a-zA-Z0-9._-]/g, "_");

  // 3. Validate file extension
  const ext = safeFileName.slice(safeFileName.lastIndexOf(".")).toLowerCase();
  if (!ALLOWED_DOCUMENT_EXTENSIONS.includes(ext)) {
    throw new Error(`Disallowed file extension: ${ext}`);
  }

  try {
    const response = await fetch(signedUrl, {
      method: "GET",
      credentials: "omit",
    });

    if (!response.ok) {
      throw new Error(`Download failed with status: ${response.status}`);
    }

    // 4. Validate content-type header
    const contentType = response.headers.get("content-type") || "";
    const baseType = contentType.split(";")[0].trim();
    if (!ALLOWED_BLOB_TYPES.has(baseType)) {
      throw new Error(`Disallowed content type: ${baseType}`);
    }

    const blob = await response.blob();
    // 5. Double-check blob MIME type
    if (!ALLOWED_BLOB_TYPES.has(blob.type)) {
      throw new Error(`Disallowed blob type: ${blob.type}`);
    }

    const blobUrl = window.URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = blobUrl;
    link.download = safeFileName;
    link.rel = "noopener noreferrer";

    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    // 6. Delay revoke to ensure download triggers before cleanup
    setTimeout(() => window.URL.revokeObjectURL(blobUrl), 10_000);
  } catch (err) {
    // 7. Never silently swallow errors
    console.error("[downloadFileWithLink] error:", err);
    throw err;
  }
}

export const getStatusId = (status: string): number | undefined => {
  switch (status.toUpperCase()) {
    case "ACTIVE":
      return STATUS.ACTIVE;
    case "DRAFT":
      return STATUS.DRAFT;
    case "PENDING":
      return STATUS.PENDING;
    case "EXPIRED":
      return STATUS.EXPIRED;
    case "INACTIVE":
      return STATUS.INACTIVE;
    case "PENDING APPROVAL":
      return STATUS.PENDING_APPROVAL;
    case "APPROVED":
      return STATUS.APPROVED;
    case "REJECTED":
      return STATUS.REJECTED;
    case "SUBMITTED":
      return STATUS.SUBMITTED;
    default:
      return undefined; // for "ALL" or unknown
  }
};

// export const formatToDDMMYYYY = (dateString) => {
//   if (!dateString) return "-";

//   const date = new Date(dateString);
//   if (isNaN(date)) return "-";

//   return date.toLocaleDateString("en-GB"); // dd/mm/yyyy
// };

export const timeAgo = (dateString: string) => {
  const date = new Date(dateString);
  const now = new Date();
  const diff = (now.getTime() - date.getTime()) / 1000; // seconds

  if (diff < 60) return "just now";
  const minutes = diff / 60;
  if (minutes < 60) return `${Math.floor(minutes)} min ago`;

  const hours = minutes / 60;
  if (hours < 24) return `${Math.floor(hours)} hour${Math.floor(hours) > 1 ? "s" : ""} ago`;

  const days = hours / 24;
  if (days < 30) return `${Math.floor(days)} day${Math.floor(days) > 1 ? "s" : ""} ago`;

  const months = days / 30;
  if (months < 12) return `${Math.floor(months)} month${Math.floor(months) > 1 ? "s" : ""} ago`;

  const years = months / 12;
  return `${Math.floor(years)} year${Math.floor(years) > 1 ? "s" : ""} ago`;
};

type RawAddress = Record<string, string | undefined | null>;

const MAX_LEN = 40;

export const buildAddressFromRawAddress = (rawAddress: RawAddress, maxLines = 4): string[] => {
  // ordered by locality → broader region
  const orderedParts = [
    rawAddress.house_number,
    rawAddress.amenity,
    rawAddress.building,
    rawAddress.road,
    rawAddress.suburb,
    rawAddress.neighbourhood,
    rawAddress.village,
    rawAddress.town,
    rawAddress.city,
    rawAddress.county,
    rawAddress.district ?? rawAddress.state_district,
    rawAddress.state,
    rawAddress.country,
  ]
    .map((v) => v?.trim())
    .filter(Boolean) as string[];

  // join as continuous address
  const text = orderedParts.join(", ");

  // word-safe splitting
  const words = text.split(" ");
  const lines: string[] = [];
  let current = "";

  for (const word of words) {
    const next = current ? `${current} ${word}` : word;
    if (next.length <= MAX_LEN) {
      current = next;
    } else {
      lines.push(current);
      current = word;
    }
  }
  if (current) lines.push(current);

  // rebalance to force min 4 lines (no repeat)
  while (lines.length < maxLines) {
    const idx = lines.reduce((maxI, l, i, arr) => (l.length > arr[maxI].length ? i : maxI), 0);

    const chunks = lines[idx].split(" ");
    if (chunks.length < 2) break;

    const mid = Math.ceil(chunks.length / 2);
    lines.splice(idx, 1, chunks.slice(0, mid).join(" "), chunks.slice(mid).join(" "));
  }

  // clamp overflow
  if (lines.length > maxLines) {
    lines[maxLines - 1] = lines
      .slice(maxLines - 1)
      .join(" ")
      .slice(0, MAX_LEN);
    lines.length = maxLines;
  }

  return lines;
};

export async function downloadZip(
  endPoint: string,
  accessToken: string | null,
  fileName?: string | null,
  onSuccess?: () => void
): Promise<void> {
  if (!endPoint) {
    throw new Error("No endpoint provided.");
  }

  if (!accessToken) {
    throw new Error("No access token provided.");
  }

  // 1. Sanitize filename — blocks path traversal
  const rawName = fileName ? `${fileName}-documents` : "documents";
  const safeName = rawName.replace(/[^a-zA-Z0-9._-]/g, "_");
  const safeFileName = `${safeName}.zip`;

  try {
    const response = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL}${endPoint}`, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${accessToken}`,
        Accept: "application/zip, application/x-zip-compressed, application/octet-stream",
      },
      credentials: "same-origin", // only send cookies to same origin
    });

    // 2. Check response status before processing
    if (!response.ok) {
      throw new Error(`Download failed with status: ${response.status}`);
    }

    // 3. Validate content-type header
    const contentType = response.headers.get("content-type") || "";
    const baseType = contentType.split(";")[0].trim();
    if (!ALLOWED_ZIP_BLOB_TYPES.has(baseType)) {
      throw new Error(`Disallowed content type: ${baseType}`);
    }

    const blob = await response.blob();

    // 4. Double-check blob MIME type
    if (!ALLOWED_ZIP_BLOB_TYPES.has(blob.type)) {
      throw new Error(`Disallowed blob type: ${blob.type}`);
    }

    const blobUrl = window.URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = blobUrl;
    link.download = safeFileName;
    link.rel = "noopener noreferrer";

    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    // 5. Delay revoke to ensure download triggers before cleanup
    setTimeout(() => window.URL.revokeObjectURL(blobUrl), 10_000);
    onSuccess?.();
  } catch (err) {
    console.error("[downloadZip] error:", err);
    throw err;
  }
}

export function limitChars(value: string, limit: number): string {
  if (!value) return "";
  return value.length > limit ? value.slice(0, limit) : value;
}

class UploadMutex {
  private lock = Promise.resolve();

  async acquire() {
    let unlockNext: () => void;

    const willLock = new Promise<void>((resolve) => {
      unlockNext = resolve;
    });

    const previousLock = this.lock;
    this.lock = previousLock.then(() => willLock);

    await previousLock;
    return unlockNext!;
  }
}

export const uploadMutex = new UploadMutex();

export type GoogleAddressComponent = {
  long_name: string;
  short_name: string;
  types: string[];
};

export type GoogleRawAddress = GoogleAddressComponent[];

type NormalizedAddress = {
  house_number?: string;
  road?: string;
  suburb?: string;
  neighbourhood?: string;
  village?: string;
  town?: string;
  city?: string;
  district?: string;
  state?: string;
  country?: string;
  postal_code?: string;
  pincode?: string;
  area?: string;
};

export const normalizeGoogleAddress = (components: GoogleRawAddress): NormalizedAddress => {
  // helper to get first matching component
  const get = (...types: string[]) =>
    components.find((c) => types.some((t) => c.types.includes(t)))?.long_name;

  // helper to get all matching components joined (for area)
  const getAll = (...types: string[]) =>
    components
      .filter((c) => types.some((t) => c.types.includes(t)))
      .map((c) => c.long_name)
      .join(", ") || undefined;

  return {
    house_number: get("street_number", "subpremise"),
    road: get("route"),
    area: getAll("plus_code", "premise", "sublocality", "sublocality_level_1", "neighborhood"),
    suburb: get("sublocality", "sublocality_level_1"),
    neighbourhood: get("neighborhood"),
    village: get("administrative_area_level_3"),
    town: get("locality", "administrative_area_level_2"),
    city: get("locality", "administrative_area_level_2"),
    district: get("administrative_area_level_2"),
    state: get("administrative_area_level_1"),
    country: get("country"),
    postal_code: get("postal_code"),
  };
};

export const buildAddressFromGoogleRaw = (
  rawAddress: GoogleRawAddress,
  fullAddress: string
): string[] => {
  const { postal_code } = normalizeGoogleAddress(rawAddress);

  let cleaned = fullAddress;
  if (postal_code) cleaned = cleaned.replace(postal_code, "");

  cleaned = cleaned.replace(/\s+/g, " ").replace(/,+/g, ",").trim();

  const tokens = cleaned
    .split(",")
    .map((t) => t.trim())
    .filter(Boolean);

  const lines: string[] = [];

  for (const token of tokens) {
    if (token.length <= MAX_LEN) {
      lines.push(token);
    } else {
      const words = token.split(" ");
      let current = "";

      for (const w of words) {
        const next = current ? `${current} ${w}` : w;
        if (next.length <= MAX_LEN) {
          current = next;
        } else {
          lines.push(current);
          current = w;
        }
      }
      if (current) lines.push(current);
    }
  }

  while (lines.length > 4) {
    let mergeIndex = -1;
    let smallestCombined = Infinity;

    for (let i = 0; i < lines.length - 1; i++) {
      const combinedLen = `${lines[i]}, ${lines[i + 1]}`.length;
      if (combinedLen <= MAX_LEN && combinedLen < smallestCombined) {
        smallestCombined = combinedLen;
        mergeIndex = i;
      }
    }

    if (mergeIndex === -1) {
      mergeIndex = lines.length - 2;
    }

    lines.splice(mergeIndex, 2, `${lines[mergeIndex]}, ${lines[mergeIndex + 1]}`);
  }

  while (lines.length < 4) lines.push("");

  return [lines[0], lines[1], lines[2], lines[3], postal_code?.trim() || ""];
};

export const toNumber = (val: any, fallback = 0) => {
  const num = Number(val);
  return Number.isFinite(num) ? num : fallback;
};

export const safeNumber = (val: any): number | null => {
  const num = Number(val);
  return Number.isFinite(num) ? num : null;
};

// Truncate based on character count
export const truncateName = (text: string, count?: number) => {
  if (!text) return text;
  return text.length > (count || 20) ? text.slice(0, count || 20) + "..." : text;
};

export const getCityFromGoogleRaw = (rawAddress: GoogleRawAddress): string => {
  const find = (type: string) => rawAddress.find((c) => c.types.includes(type))?.long_name?.trim();
  return find("administrative_area_level_3") || find("locality") || "";
};

export const getStateFromGoogleRaw = (rawAddress: GoogleRawAddress): string => {
  const find = (type: string) => rawAddress.find((c) => c.types.includes(type))?.long_name?.trim();

  return find("administrative_area_level_1") || "";
};

export async function downloadZipPost(
  endPoint: string,
  accessToken: string,
  body?: Record<string, unknown>, // ❌ any → ✅ typed
  fileName?: string,
  onSuccess?: () => void
): Promise<void> {
  if (!endPoint) {
    throw new Error("No endpoint provided.");
  }

  if (!accessToken) {
    throw new Error("No access token provided.");
  }

  // 1. Sanitize filename — blocks path traversal
  const rawName = fileName ? `${fileName}-documents` : "documents";
  const safeName = rawName.replace(/[^a-zA-Z0-9._-]/g, "_");
  const safeFileName = `${safeName}.zip`;

  try {
    const response = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL}${endPoint}`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${accessToken}`,
        Accept: "application/zip, application/x-zip-compressed, application/octet-stream",
        "Content-Type": "application/json",
      },
      // 2. Safely serialize body — never pass raw unsanitized body
      body: body ? JSON.stringify(body) : undefined,
      credentials: "same-origin",
    });

    // 3. Check response status before processing
    if (!response.ok) {
      throw new Error(`Download failed with status: ${response.status}`);
    }

    // 4. Validate content-type header
    const contentType = response.headers.get("content-type") || "";
    const baseType = contentType.split(";")[0].trim();
    if (!ALLOWED_ZIP_BLOB_TYPES.has(baseType)) {
      throw new Error(`Disallowed content type: ${baseType}`);
    }

    const blob = await response.blob();

    // 5. Double-check blob MIME type
    if (!ALLOWED_ZIP_BLOB_TYPES.has(blob.type)) {
      throw new Error(`Disallowed blob type: ${blob.type}`);
    }

    const blobUrl = window.URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = blobUrl;
    link.download = safeFileName;
    link.rel = "noopener noreferrer";

    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    // 6. Delay revoke to ensure download triggers before cleanup
    setTimeout(() => window.URL.revokeObjectURL(blobUrl), 10_000);
    onSuccess?.();
  } catch (err) {
    console.error("[downloadZipPost] error:", err);
    throw err;
  }
}
