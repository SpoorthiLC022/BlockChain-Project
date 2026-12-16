/**
 * Maps a Supabase product row (snake_case) to the camelCase format used in the UI.
 * 
 * Replaces 4 duplicated inline mapping blocks in productService.js.
 * Handles the full superset of fields across all mapping contexts:
 * - verifyProduct, trackProduct: productId, name, brand, productHash, currentOwner, blockchainHash, createdAt
 * - getProductsByOwner: same as above
 * - getAllProducts: same as above + isAuthentic
 * 
 * @param {Object} row - A product row from Supabase with snake_case column names
 * @returns {Object} Product object with camelCase field names
 */
export default function mapProduct(row) {
  if (!row) return null;

  return {
    productId: row.product_id,
    name: row.name,
    brand: row.brand,
    productHash: row.product_hash,
    currentOwner: row.current_owner,
    blockchainHash: row.blockchain_hash,
    createdAt: row.created_at,
    // Include isAuthentic when present (used by getAllProducts)
    ...(row.is_authentic !== undefined && { isAuthentic: row.is_authentic })
  };
}
