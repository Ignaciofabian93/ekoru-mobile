const plain = (text: string): string =>
  text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();

/** Whether a text has what was typed, with or without its accents and capitals. */
export const includesText = (text: string, typed: string): boolean =>
  plain(text).includes(plain(typed.trim()));
