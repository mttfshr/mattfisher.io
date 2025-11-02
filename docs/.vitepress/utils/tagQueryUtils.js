/**
 * Tag Query Utilities (Browser-Safe)
 * Spec: 007-collection-visibility-model
 * 
 * Browser-safe utilities for tag query validation.
 * These functions don't require database access.
 */

/**
 * Validate tag query AST structure
 * 
 * @param {Object} ast - Tag query AST to validate
 * @returns {Object} { valid: boolean, error?: string }
 */
export function validateTagQueryAST(ast) {
  if (!ast || typeof ast !== 'object') {
    return { valid: false, error: 'Query must be an object' };
  }

  // Tag node
  if (ast.type === 'tag') {
    if (typeof ast.value !== 'string') {
      return { valid: false, error: 'Tag value must be a string' };
    }
    return { valid: true };
  }

  // NOT operator
  if (ast.operator === 'NOT') {
    if (!ast.operand) {
      return { valid: false, error: 'NOT operator requires an operand' };
    }
    return validateTagQueryAST(ast.operand);
  }

  // AND/OR operators
  if (ast.operator === 'AND' || ast.operator === 'OR') {
    if (!Array.isArray(ast.operands) || ast.operands.length === 0) {
      return { valid: false, error: `${ast.operator} operator requires at least one operand` };
    }

    // Validate each operand
    for (const operand of ast.operands) {
      const result = validateTagQueryAST(operand);
      if (!result.valid) {
        return result;
      }
    }

    return { valid: true };
  }

  return { valid: false, error: `Unknown operator or type: ${ast.operator || ast.type}` };
}

/**
 * Evaluate a tag query AST against an array of item tags
 *
 * @param {string[]} itemTags - Array of tags from item (e.g., ["music", "live", "performance"])
 * @param {Object} queryAST - Tag query abstract syntax tree
 * @returns {boolean} - True if item matches the query
 *
 * @example
 * // Simple tag
 * evaluateTagQuery(["music", "jazz"], {type: "tag", value: "music"}) // true
 *
 * @example
 * // AND operator
 * evaluateTagQuery(
 *   ["music", "jazz", "live"],
 *   {
 *     operator: "AND",
 *     operands: [
 *       {type: "tag", value: "music"},
 *       {type: "tag", value: "jazz"}
 *     ]
 *   }
 * ) // true
 */
export function evaluateTagQuery(itemTags, queryAST) {
  // Validate inputs
  if (!Array.isArray(itemTags)) {
    console.warn('evaluateTagQuery: itemTags must be an array');
    return false;
  }

  if (!queryAST || typeof queryAST !== 'object') {
    console.warn('evaluateTagQuery: queryAST must be an object');
    return false;
  }

  // Normalize tags to lowercase for case-insensitive matching
  const normalizedTags = itemTags.map(tag =>
    typeof tag === 'string' ? tag.toLowerCase() : String(tag).toLowerCase()
  );

  // Handle simple tag match
  if (queryAST.type === 'tag') {
    if (!queryAST.value) {
      return false;
    }
    const normalizedQueryTag = queryAST.value.toLowerCase();
    return normalizedTags.includes(normalizedQueryTag);
  }

  // Handle AND operator - all operands must match
  if (queryAST.operator === 'AND') {
    if (!Array.isArray(queryAST.operands)) {
      return false;
    }
    return queryAST.operands.every(operand =>
      evaluateTagQuery(itemTags, operand)
    );
  }

  // Handle OR operator - at least one operand must match
  if (queryAST.operator === 'OR') {
    if (!Array.isArray(queryAST.operands)) {
      return false;
    }
    return queryAST.operands.some(operand =>
      evaluateTagQuery(itemTags, operand)
    );
  }

  // Handle NOT operator - operand must NOT match
  if (queryAST.operator === 'NOT') {
    if (!queryAST.operand) {
      return false;
    }
    return !evaluateTagQuery(itemTags, queryAST.operand);
  }

  // Unknown operator or malformed AST
  return false;
}
