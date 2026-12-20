/**
 * Change non-breaking and double spaces to single spaces, and trim the text.
 *
 * @param {string} text The text.
 *
 * @return {string} The text without double spaces.
 */
export default ( text ) => text
	.replace( /&nbsp;|&#160;/gi, ' ' )
	.replace( /\s{2,}/g, ' ' ) // Change multiple spaces to one space.
	.replace( /\s\./g, '.' ) // Remove a space before a period.
	.replace( /^\s+|\s+$/g, '' ) // Trim.
