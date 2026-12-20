/**
 * Escape the regular expression characters in a string.
 *
 * @param {string} text The text.
 *
 * @return {string} The escaped text.
 */
export default ( text ) => text.replace( /[.*+?^${}()|[\]\\]/g, '\\$&' )
