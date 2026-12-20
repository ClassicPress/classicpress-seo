/**
 * External dependencies
 */
import includes from 'lodash/includes'

/**
 * Internal dependencies
 */
import Research from '../Research'
import stripTags from '../helpers/stripTags'
import stripSpaces from '../helpers/stripSpaces'

/**
 * Test that the focus keyword, or one of its plural forms, is in the content.
 */
class KeywordInContent extends Research {
	constructor() {
		super()
		this.prefix = 'keywordInContent'
	}

	run( paper ) {
		if ( '' === paper.get( 'content' ) || '' === paper.get( 'keyword' ) ) {
			return this.announce( 'empty', 0 )
		}

		const content = stripSpaces( stripTags( paper.getLower( 'content' ) ) )
		let hasKeyword = false
		paper.get( 'keywordCombinations' ).some( ( combination ) => {
			hasKeyword = includes( content, combination )

			return hasKeyword
		} )

		return this.announce( hasKeyword, hasKeyword ? this.getScore( 'keywordInContent' ) : 0 )
	}
}

export default KeywordInContent
