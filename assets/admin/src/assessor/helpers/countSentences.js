/**
 * External dependencies
 */
import flow from 'lodash/flow'
import filter from 'lodash/filter'
import ParseEnglish from 'parse-english'

/**
 * Internal dependencies
 */
import stripTags from './stripTags'
import stripSpaces from './stripSpaces'
import stripShortcodes from './stripShortcodes'
import stripConnectors from './stripConnectors'
import stripHTMLComments from './stripHTMLComments'
import stripHTMLEntities from './stripHTMLEntities'

/**
 * Count the sentences in a text.
 *
 * @param {string} text The text.
 *
 * @return {number} The number of sentences.
 */
export default ( text ) => {
	text = flow( [
		stripTags,
		stripHTMLComments,
		stripShortcodes,
		stripSpaces,
		stripHTMLEntities,
		stripConnectors,
	] )( text )

	if ( '' === text ) {
		return 0
	}

	const paragraph = new ParseEnglish().tokenizeParagraph( text )

	return filter( paragraph.children, { type: 'SentenceNode' } ).length
}
