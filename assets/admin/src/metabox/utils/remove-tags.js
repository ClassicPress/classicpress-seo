/**
 * Change each HTML tag in a string to a line break.
 *
 * @param {string} text The text.
 *
 * @return {string} The text without tags.
 */
export default function( text ) {
	if ( undefined === text ) {
		return text
	}

	return text.replace( /<\/?[a-z][^>]*?>/gi, '\n' )
}
