/**
 * External dependencies
 */
import map from 'lodash/map'
import filter from 'lodash/filter'

/**
 * Internal dependencies
 */
import Research from '../Research'
import getWords from '../helpers/getWords'
import getParagraphs from '../helpers/getParagraphs'

/**
 * Get the paragraphs of a text with their word counts.
 *
 * @param {string} text The text.
 *
 * @return {Array} The paragraphs with at least one word.
 */
const getParagraphsWithWordCount = ( text ) => {
	const paragraphs = map( getParagraphs( text ), ( paragraph ) => ( {
		wordCount: getWords( paragraph ).length,
		text: paragraph,
	} ) )

	return filter( paragraphs, ( paragraph ) => paragraph.wordCount > 0 )
}

/**
 * Test that no paragraph has more than 120 words.
 */
class ContentHasShortParagraphs extends Research {
	constructor() {
		super()
		this.prefix = 'contentHasShortParagraphs'
	}

	run( paper ) {
		if ( '' === paper.get( 'content' ) ) {
			return this.announce( 'empty', 0 )
		}

		const hasShortParagraphs = ! getParagraphsWithWordCount( paper.get( 'content' ) )
			.some( ( paragraph ) => paragraph.wordCount > 120 )

		return this.announce( hasShortParagraphs, hasShortParagraphs ? this.getScore( 'contentHasShortParagraphs' ) : 0 )
	}
}

export default ContentHasShortParagraphs
