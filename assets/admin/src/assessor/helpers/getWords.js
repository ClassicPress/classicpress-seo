/**
 * External dependencies
 */
import map from 'lodash/map'
import flow from 'lodash/flow'
import filter from 'lodash/filter'

/**
 * Internal dependencies
 */
import stripTags from './stripTags'
import stripSpaces from './stripSpaces'
import stripShortcodes from './stripShortcodes'
import stripConnectors from './stripConnectors'
import stripRemovables from './stripRemovables'
import stripHTMLComments from './stripHTMLComments'
import stripHTMLEntities from './stripHTMLEntities'
import removePunctuation from './removePunctuation'

/**
 * Get the words of a text.
 *
 * @param {string} text The text.
 *
 * @return {Array} The words.
 */
const getAllWords = ( text ) => {
	text = flow( [
		stripTags,
		stripHTMLComments,
		stripShortcodes,
		stripSpaces,
		stripHTMLEntities,
		stripConnectors,
		stripRemovables,
	] )( text )

	if ( '' === text ) {
		return []
	}

	const words = map( text.split( /\s/g ), ( word ) => removePunctuation( word ) )

	return filter( words, ( word ) => '' !== word.trim() )
}

/**
 * Get the words of a text.
 *
 * @param {string} text  The text.
 * @param {number} limit The maximum number of words to get.
 *
 * @return {Array|boolean} The words, or false if the text has no words.
 */
export default ( text, limit ) => {
	const words = getAllWords( text )
	limit = limit || false

	if ( 0 === words.length ) {
		return false
	}

	return false === limit ? words : words.slice( 0, limit )
}
