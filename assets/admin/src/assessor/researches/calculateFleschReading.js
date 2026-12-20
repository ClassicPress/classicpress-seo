/**
 * External dependencies
 */
import inRange from 'lodash/inRange'

/**
 * Internal dependencies
 */
import Research from '../Research'
import fleschReading from '../helpers/fleschReading'

/**
 * Score and note for each reading ease level.
 */
const levels = {
	veryEasy: { score: 6, note: 'very easy' },
	easy: { score: 5, note: 'easy' },
	fairlyEasy: { score: 5, note: 'fairly easy' },
	okay: { score: 4, note: 'okay' },
	fairlyDifficult: { score: 3, note: 'fairly difficult' },
	difficult: { score: 2, note: 'difficult' },
	veryDifficult: { score: 1, note: 'very difficult' },
}

/**
 * Test the Flesch reading ease of the content.
 */
class CalculateFleschReading extends Research {
	constructor() {
		super()
		this.prefix = 'calculateFleschReading'
	}

	run( paper ) {
		if ( '' === paper.get( 'content' ) ) {
			return this.announce( 'empty', 0, [ 0, 0, 0 ] )
		}

		fleschReading.calculate( paper.get( 'content' ) )

		const level = this.calculateResult( fleschReading.ease )
		const score = Math.min( levels[ level ].score, this.getScore( 'calculateFleschReading' ) )

		return this.announce( score >= 4, score, [ levels[ level ].note, fleschReading.ease, level ] )
	}

	/**
	 * Get the level of a reading ease score.
	 *
	 * @param {number} ease The reading ease score.
	 *
	 * @return {string} The level.
	 */
	calculateResult( ease ) {
		if ( ease > 90 ) {
			return 'veryEasy'
		}

		if ( inRange( ease, 80.01, 91 ) ) {
			return 'easy'
		}

		if ( inRange( ease, 70.01, 80.01 ) ) {
			return 'fairlyEasy'
		}

		if ( inRange( ease, 60.01, 70.01 ) ) {
			return 'okay'
		}

		if ( inRange( ease, 50.01, 60.01 ) ) {
			return 'fairlyDifficult'
		}

		if ( inRange( ease, 31, 50.01 ) ) {
			return 'difficult'
		}

		return 'veryDifficult'
	}
}

export default CalculateFleschReading
