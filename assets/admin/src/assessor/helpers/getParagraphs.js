/**
 * External dependencies
 */
import map from 'lodash/map'
import { autop } from '@wordpress/autop'

/**
 * Internal dependencies
 */
import stripTags from './stripTags'
import stripShortcodes from './stripShortcodes'

/**
 * Get the content of each paragraph in a text.
 *
 * @param {string}  text        The text with paragraph tags.
 * @param {boolean} withoutTags Remove the HTML tags from the paragraphs.
 *
 * @return {Array} The paragraphs.
 */
const matchParagraphs = ( text, withoutTags ) => {
	const matches = []
	const paragraphRegex = /<p(?:[^>]+)?>(.*?)<\/p>/gi
	withoutTags = withoutTags || false

	let match
	while ( null !== ( match = paragraphRegex.exec( text ) ) ) {
		matches.push( match )
	}

	return map( matches, ( paragraph ) => withoutTags ? stripTags( paragraph[ 1 ] ) : paragraph[ 1 ] )
}

/**
 * Get the paragraphs of a text.
 *
 * @param {string}  text        The text.
 * @param {boolean} withoutTags Remove the HTML tags from the paragraphs.
 *
 * @return {Array} The paragraphs, or the full text if it has no paragraphs.
 */
export default ( text, withoutTags ) => {
	const paragraphs = matchParagraphs( autop( stripShortcodes( text ) ), withoutTags )

	return paragraphs.length > 0 ? paragraphs : [ text ]
}
