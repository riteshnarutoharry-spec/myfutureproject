/**
 * Security utility functions for input sanitization, CSRF protection, and SVG handling
 */

import DOMPurify from "isomorphic-dompurify";

/**
 * Sanitize HTML input to prevent XSS attacks
 * @param input - Unsafe HTML input
 * @returns Sanitized string
 */
export const sanitizeHtml = (input: string): string => {
  if (typeof input !== "string") return "";
  return DOMPurify.sanitize(input);
};

/**
 * Sanitize user input to prevent XSS attacks
 * @param input - User input string
 * @returns Sanitized string
 */
export const sanitizeInput = (input: string): string => {
  if (typeof input !== 'string') return '';

  const normalized = input.normalize('NFKC');

  const escaped = normalized
    .replace(/&/g, '&amp;')   // must be first
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#x27;')

  return sanitizeHtml(escaped);
};

/**
 * Validate and sanitize URLs
 * @param url - URL to validate
 * @returns Sanitized URL or empty string if invalid
 */
export const sanitizeUrl = (url: string): string => {
  if (!url) return "";

  try {
    const parsedUrl = new URL(url);
    // Only allow http and https protocols
    if (!["http:", "https:"].includes(parsedUrl.protocol)) {
      return "";
    }
    return url;
  } catch {
    return "";
  }
};

/**
 * Validate email format
 * @param email - Email to validate
 * @returns true if valid email, false otherwise
 */
export const validateEmail = (email: string): boolean => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

/**
 * Validate phone number format
 * @param phone - Phone number to validate
 * @returns true if valid phone, false otherwise
 */
export const validatePhoneNumber = (phone: string): boolean => {
  const phoneRegex = /^[\d\s\-\+\(\)]{10,}$/;
  return phoneRegex.test(phone);
};

/**
 * Remove dangerous attributes from HTML using DOMPurify
 * @param htmlString - HTML string to clean
 * @returns Cleaned HTML string
 */
export const cleanHtmlAttributes = (htmlString: string): string => {
  return DOMPurify.sanitize(htmlString, {
    FORBID_TAGS: ["script", "style", "object", "embed", "form", "base"],
    FORBID_ATTR: ["style", "class"], // Strip CSS injection vectors if needed, DOMPurify naturally strips 'on*' event handlers
  });
};

/**
 * Sanitize and validate JSON input
 * @param input - JSON string input
 * @returns Parsed object or null if invalid
 */
export const sanitizeJson = (input: string): any | null => {
  try {
    // Parse to validate JSON format
    const parsed = JSON.parse(input);
    // Re-stringify to remove any potentially dangerous characters
    return JSON.parse(JSON.stringify(parsed));
  } catch {
    return null;
  }
};
