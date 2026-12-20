// Punctuation characters at the start or at the end of a word.
const punctuationRegexString = '[\\–\\-\\(\\)_\\[\\]’“”"\'.?!:;,¿¡«»‹›\u2014\u00d7\u002b\u0026<>]+'
const punctuationRegexStart = new RegExp( '^' + punctuationRegexString )
const punctuationRegexEnd = new RegExp( punctuationRegexString + '$' )

/**
 * Remove the punctuation at the start and at the end of a word.
 *
 * @param {string} text The word.
 *
 * @return {string} The word without punctuation.
 */
export default ( text ) => text
	.replace( punctuationRegexStart, '' )
	.replace( punctuationRegexEnd, '' )
