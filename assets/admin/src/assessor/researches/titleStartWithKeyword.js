/**
 * Internal dependencies
 */
import Research from '../Research'

/**
 * Test that the focus keyword is in the first half of the SEO title.
 */
class TitleStartWithKeyword extends Research {
	constructor() {
		super()
		this.prefix = 'titleStartWithKeyword'
	}

	run( paper ) {
		if ( '' === paper.getLower( 'keyword' ) || '' === paper.getLower( 'title' ) ) {
			return this.announce( 'empty', 0 )
		}

		const title = paper.getLower( 'title' )
		const position = title.indexOf( paper.getLower( 'keyword' ) )
		const startsWithKeyword = position >= 0 && position < Math.floor( title.length / 2 )

		return this.announce( startsWithKeyword, startsWithKeyword ? this.getScore( 'titleStartWithKeyword' ) : 0 )
	}
}

export default TitleStartWithKeyword
