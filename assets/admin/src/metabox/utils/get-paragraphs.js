import { map } from 'lodash-es'
import { autop } from '@wordpress/autop'
import removeTags from './remove-tags'
import removeShortcodes from './remove-shortcodes'

/**
 * Get the text of each <p> element in an HTML string.
 *
 * @param {string}  text             The HTML.
 * @param {boolean} shouldRemoveTags Change the inner tags to line breaks.
 *
 * @return {Array} The paragraphs.
 */
function matchParagraphs( text, shouldRemoveTags ) {
	const matches = []
	const regex = /<p(?:[^>]+)?>(.*?)<\/p>/gi
	let match

	shouldRemoveTags = shouldRemoveTags || false
	while ( null !== ( match = regex.exec( text ) ) ) {
		matches.push( match )
	}

	return map( matches, ( paragraph ) => shouldRemoveTags ? removeTags( paragraph[ 1 ] ) : paragraph[ 1 ] )
}

/**
 * Split content into paragraphs. Shortcodes are removed first, and autop
 * adds the <p> tags.
 *
 * @param {string}  content          The content.
 * @param {boolean} shouldRemoveTags Change the inner tags to line breaks.
 *
 * @return {Array} The paragraphs, or the content as one item.
 */
export default function( content, shouldRemoveTags ) {
	const paragraphs = matchParagraphs( autop( removeShortcodes( content ) ), shouldRemoveTags )

	return paragraphs.length > 0 ? paragraphs : [ content ]
}
