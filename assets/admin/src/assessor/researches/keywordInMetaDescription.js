/**
 * External dependencies
 */
import includes from 'lodash/includes'

/**
 * Internal dependencies
 */
import Research from '../Research'
import stripSpaces from '../helpers/stripSpaces'

/**
 * Test that the focus keyword is in the meta description.
 */
class KeywordInMetaDescription extends Research {
	constructor() {
		super()
		this.prefix = 'keywordInMetaDescription'
	}

	run( paper ) {
		if ( '' === paper.getLower( 'description' ) ) {
			return this.announce( 'empty', 0 )
		}

		const hasKeyword = '' !== paper.getLower( 'keyword' ) &&
			includes( stripSpaces( paper.getLower( 'description' ) ), paper.getLower( 'keyword' ) )

		return this.announce( hasKeyword, hasKeyword ? this.getScore( 'keywordInMetaDescription' ) : 0 )
	}
}

export default KeywordInMetaDescription
