/**
 * External dependencies
 */
import includes from 'lodash/includes'

/**
 * Internal dependencies
 */
import Research from '../Research'

/**
 * Test that the focus keyword is in the first 10% of the content.
 */
class KeywordIn10Content extends Research {
	constructor() {
		super()
		this.prefix = 'keywordIn10Content'
	}

	run( paper ) {
		let words = paper.getContentWords()
		if ( false === words || 0 === words.length || '' === paper.getLower( 'keyword' ) ) {
			return this.announce( 'empty', 0 )
		}

		// For long content, test only the first 10% of the words.
		if ( words.length > 400 ) {
			words = words.slice( 0, Math.floor( words.length * 0.1 ) )
		}

		const hasKeyword = includes( words.join( ' ' ), paper.getLower( 'keyword' ) )

		return this.announce( hasKeyword, hasKeyword ? this.getScore( 'keywordIn10Content' ) : 0 )
	}
}

export default KeywordIn10Content
