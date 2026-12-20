/**
 * External dependencies
 */
import includes from 'lodash/includes'

/**
 * Internal dependencies
 */
import Research from '../Research'

/**
 * Test that the focus keyword is in the SEO title.
 */
class KeywordInTitle extends Research {
	constructor() {
		super()
		this.prefix = 'keywordInTitle'
	}

	run( paper ) {
		const title = paper.getLower( 'title' )
		if ( '' === title ) {
			return this.announce( 'empty', 0 )
		}

		const hasKeyword = '' !== paper.getLower( 'keyword' ) && includes( title, paper.getLower( 'keyword' ) )

		return this.announce( hasKeyword, hasKeyword ? this.getScore( 'keywordInTitle' ) : 0 )
	}
}

export default KeywordInTitle
