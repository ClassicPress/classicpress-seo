/**
 * Remove the words that contain only numbers.
 *
 * @param {string} text The text.
 *
 * @return {string} The text without numbers.
 */
export default ( text ) => {
	text = text.replace( /\b[0-9]+\b/g, '' )

	return '.' === text ? '' : text
}
