/**
 * External dependencies
 */
import inRange from 'lodash/inRange'

/**
 * Internal dependencies
 */
import Research from '../Research'

/**
 * Test the number of words in the content.
 */
class LengthContent extends Research {
	constructor() {
		super()
		this.prefix = 'lengthContent'
	}

	run( paper ) {
		const words = paper.getContentWords()
		if ( false === words || 0 === words.length ) {
			return this.announce( 'empty', 0 )
		}

		const wordCount = words.length
		const score = Math.min( this.calculateScore( wordCount ), this.getScore( 'lengthContent' ) )

		return this.announce( score > 0, score, [ wordCount ] )
	}

	/**
	 * Calculate the score from the number of words.
	 *
	 * @param {number} wordCount The number of words.
	 *
	 * @return {number} The score.
	 */
	calculateScore( wordCount ) {
		if ( wordCount < 2500 ) {
			if ( inRange( wordCount, 2000, 2500 ) ) {
				return 5
			}

			if ( inRange( wordCount, 1500, 2000 ) ) {
				return 4
			}

			if ( inRange( wordCount, 1000, 1500 ) ) {
				return 3
			}

			if ( inRange( wordCount, 500, 1000 ) ) {
				return 2
			}

			return 0
		}

		return 8
	}
}

export default LengthContent
