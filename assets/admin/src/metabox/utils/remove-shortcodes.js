const shortcodeOpen = /\[[^<>&\/\[\]\x00-\x20=]+?( [^\]]+?)?\]/g
const shortcodeClose = new RegExp( '\\[/[^<>&/\\[\\]\x00-\x20=]+?\\]', 'g' )

/**
 * Remove the shortcode tags from a string. Keep the text between them.
 *
 * @param {string} text The text.
 *
 * @return {string} The text without shortcodes.
 */
export default function( text ) {
	return text.replace( shortcodeOpen, '' ).replace( shortcodeClose, '' )
}
