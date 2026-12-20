/**
 * Internal dependencies
 */
import Research from '../Research'

/**
 * Test that the focus keyword is in a subheading (H2 to H6).
 */
class KeywordInSubheadings extends Research {
	constructor() {
		super()
		this.prefix = 'keywordInSubheadings'
	}

	run( paper ) {
		if ( '' === paper.get( 'keyword' ) || '' === paper.get( 'content' ) ) {
			return this.announce( 'empty', 0 )
		}

		const regex = new RegExp( '<h[2-6][^>]*>.*' + paper.getLower( 'keyword' ) + '.*</h[2-6]>', 'gi' )
		const hasKeyword = null !== paper.getLower( 'content' ).match( regex )

		return this.announce( hasKeyword, hasKeyword ? this.getScore( 'keywordInSubheadings' ) : 0 )
	}
}

export default KeywordInSubheadings
