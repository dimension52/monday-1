/**
 * Capitalize text by sentence case
 * - First letter of each sentence is uppercase
 * - Rest of the sentence is lowercase
 * - Handles sentences ending with . ! ? followed by space
 */
export const capitalizeBySentence = (text) => {
  if (!text || typeof text !== 'string') return text;
  
  // Handle the text in a way that preserves sentence structure
  let result = '';
  let capitalizeNext = true;
  
  for (let i = 0; i < text.length; i++) {
    const char = text[i];
    const prevChar = i > 0 ? text[i - 1] : '';
    
    // Check if we should capitalize the next letter
    if (capitalizeNext && /[a-zA-Z]/.test(char)) {
      result += char.toUpperCase();
      capitalizeNext = false;
    } else {
      result += char.toLowerCase();
    }
    
    // Check if this is a sentence ending (., !, ?) followed by space or end of string
    if (/[.!?]/.test(char)) {
      // Look ahead to see if there's whitespace after
      const nextChar = i < text.length - 1 ? text[i + 1] : '';
      if (nextChar === ' ' || nextChar === '\n' || i === text.length - 1) {
        capitalizeNext = true;
      }
    }
  }
  
  return result;
};