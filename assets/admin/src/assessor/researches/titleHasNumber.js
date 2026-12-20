/**
 * Internal dependencies
 */
import Research from '../Research'

/**
 * Test that the SEO title has a number.
 */
class TitleHasNumber extends Research {
	constructor() {
		super()
		this.prefix = 'titleHasNumber'
	}

	run( paper ) {
		if ( '' === paper.get( 'title' ) ) {
			return this.announce( 'empty', 0 )
		}

		const hasNumber = /\d+/.test( paper.get( 'title' ) )

		return this.announce( hasNumber, hasNumber ? this.getScore( 'titleHasNumber' ) : 0 )
	}
}

export default TitleHasNumber
