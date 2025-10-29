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
