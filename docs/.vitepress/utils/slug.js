/**
 * Slug generation utility
 * Spec: 010-multi-type-creative-work
 * Task: T010-002
 * 
 * Generates URL-friendly slugs from titles with duplicate handling.
 */

/**
 * Generate URL-friendly slug from title
 * 
 * @param {string} title - Item title to convert to slug
 * @param {string[]} existingSlugs - Array of already used slugs for duplicate checking
 * @returns {string} Unique slug (lowercase, hyphens, max 50 chars)
 * 
 * @example
 * generateSlug('My Video Title') // => 'my-video-title'
 * generateSlug('Hello! World?') // => 'hello-world'
 * generateSlug('test', ['test']) // => 'test-2'
 * generateSlug('test', ['test', 'test-2']) // => 'test-3'
 */
export function generateSlug(title, existingSlugs = []) {
  // Convert to lowercase and replace non-alphanumeric with hyphens
  let slug = title.toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')  // Replace non-alphanumeric with single hyphen
    .replace(/^-+|-+$/g, '')       // Trim hyphens from start and end
    .substring(0, 50);              // Limit length to 50 characters
  
  // Handle duplicates by appending counter
  let finalSlug = slug;
  let counter = 2;
  
  while (existingSlugs.includes(finalSlug)) {
    finalSlug = `${slug}-${counter}`;
    counter++;
  }
  
  return finalSlug;
}
