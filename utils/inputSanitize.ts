/** For every keystroke: a trailing space stays, or "Ana Pérez" could not be typed. */
export const sanitizeInput = (input: string): string =>
  input
    .replace(/[\x00-\x1F\x7F]/g, "")
    .replace(/ {2,}/g, " ")
    .replace(/^\s+/, "");

export const sanitizeEmail = (email: string): string => email.replace(/\s+/g, "").toLowerCase();

/** The last trim, once the person has finished typing. */
export const sanitizeOnSubmit = (input: string): string => input.trim().replace(/\s+/g, " ");

/** A sign-in code: at most six digits. Pasted ones often carry spaces or dashes. */
export const sanitizeCode = (input: string): string => input.replace(/\D/g, "").slice(0, 6);
