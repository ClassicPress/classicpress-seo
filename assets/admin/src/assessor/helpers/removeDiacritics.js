/**
 * Internal dependencies
 */
import diacritics from '../config/diacritics'

const diacriticsRegex = new RegExp( Object.keys( diacritics ).join( '|' ) )

/**
 * Change the characters with diacritics to their plain Latin form.
 *
 * @param {string} text The text.
 *
 * @return {string} The text without diacritics.
 */
export default ( text ) => {
	if ( undefined === text ) {
		return text
	}

	if ( ! diacriticsRegex.test( text ) ) {
		return text
	}

	return text.replace( /[^A-Za-z0-9!@#$%^&*(),.?":{}|<>\/\[\] ]/g, ( character ) => diacritics[ character ] || character )
}
