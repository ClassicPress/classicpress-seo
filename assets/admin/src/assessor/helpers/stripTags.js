/**
 * Change HTML tags to line breaks.
 *
 * @param {string} text The text.
 *
 * @return {string} The text without HTML tags.
 */
export default ( text ) => {
	if ( undefined === text ) {
		return text
	}

	return text.replace( /<\/?[a-z][^>]*?>/gi, '\n' )
}
