/**
 * Internal dependencies
 */
import Research from '../Research'

/**
 * Test that the permalink has at most 75 characters.
 */
class LengthPermalink extends Research {
	constructor() {
		super()
		this.prefix = 'lengthPermalink'
	}

	run( paper ) {
		const permalink = paper.get( 'permalink' )
		const length = permalink.length
		const score = Math.min( this.calculateScore( length ), this.getScore( 'lengthPermalink' ) )

		if ( '' === permalink ) {
			return this.announce( 'empty', 0 )
		}

		return this.announce( score > 0, score, [ length ] )
	}

	/**
	 * Calculate the score from the permalink length.
	 *
	 * @param {number} length The number of characters.
	 *
	 * @return {number} The score.
	 */
	calculateScore( length ) {
		return length > 75 ? 0 : 4
	}
}

export default LengthPermalink
