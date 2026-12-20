/**
 * Remove HTML entities from a text.
 *
 * @param {string} text The text.
 *
 * @return {string} The text without HTML entities.
 */
export default ( text ) => text.replace( /&\S+?;/g, '' )
