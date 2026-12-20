/**
 * External dependencies
 */
import includes from 'lodash/includes'

/**
 * Internal dependencies
 */
import Research from '../Research'

/**
 * Test that the focus keyword is in the permalink.
 */
class KeywordInPermalink extends Research {
	constructor() {
		super()
		this.prefix = 'keywordInPermalink'
	}

	run( paper ) {
		if ( '' === paper.getLower( 'permalink' ) ) {
			return this.announce( 'empty', 0 )
		}

		const permalink = paper.getLower( 'permalink' ).replace( /[-_]/gi, '-' )
		const hasKeyword = '' !== paper.getLower( 'keyword' ) && includes( permalink, paper.get( 'keywordPermalink' ) )

		return this.announce( hasKeyword, hasKeyword ? this.getScore( 'keywordInPermalink' ) : 0 )
	}
}

export default KeywordInPermalink
