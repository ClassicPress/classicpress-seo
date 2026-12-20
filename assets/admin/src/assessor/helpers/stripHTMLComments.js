/**
 * Remove HTML comments from a text.
 *
 * @param {string} text The text.
 *
 * @return {string} The text without HTML comments.
 */
export default ( text ) => text.replace( /<!--[\s\S]*?-->/g, '' )
