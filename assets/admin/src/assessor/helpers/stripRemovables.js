// Characters to remove from the text.
const removeRegExp = new RegExp( [
	'[',
	// Latin-1 Supplement (extract).
	'\u0080-\u00BF\u00D7\u00F7',
	// General Punctuation to Miscellaneous Symbols and Arrows.
	'\u2000-\u2BFF',
	// Supplemental Punctuation.
	'\u2E00-\u2E7F',
	']',
].join( '' ), 'g' )

/**
 * Remove punctuation and symbol characters from a text.
 *
 * @param {string} text The text.
 *
 * @return {string} The text without these characters.
 */
export default ( text ) => text.replace( removeRegExp, '' )
