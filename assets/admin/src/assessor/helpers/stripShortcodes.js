const shortcodeNameMatcher = '[^<>&/\\[\\]\x00-\x20=]+?'
const shortcodeStartRegex = new RegExp( '\\[' + shortcodeNameMatcher + '( [^\\]]+?)?\\]', 'g' )
const shortcodeEndRegex = new RegExp( '\\[/' + shortcodeNameMatcher + '\\]', 'g' )

/**
 * Remove shortcodes and orphan closing shortcodes from a text.
 *
 * @param {string} text The text.
 *
 * @return {string} The text without shortcodes.
 */
export default ( text ) => text
	.replace( shortcodeStartRegex, '' )
	.replace( shortcodeEndRegex, '' )
