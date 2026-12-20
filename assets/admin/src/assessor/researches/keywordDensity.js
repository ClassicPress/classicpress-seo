/**
 * External dependencies
 */
import inRange from 'lodash/inRange'

/**
 * Internal dependencies
 */
import Research from '../Research'
import stripTags from '../helpers/stripTags'
import stripSpaces from '../helpers/stripSpaces'

/**
 * Test that the focus keyword density is between 0.5% and 2.5%.
 */
class KeywordDensity extends Research {
	constructor() {
		super()
		this.prefix = 'keywordDensity'
	}

	run( paper ) {
		const words = paper.getContentWords()
		if ( false === words || 0 === words.length ) {
			return this.announce( 'empty', 0, [ 0, 0 ] )
		}

		if ( ! words || ! paper.get( 'keywordCombinations' ) ) {
			return this.announce( false, 0, [ 0, 0 ] )
		}

		const keywordRegex = new RegExp( paper.get( 'keywordCombinations' ).join( '|' ), 'gi' )
		const count = ( stripSpaces( stripTags( paper.get( 'content' ) ) ).match( keywordRegex ) || [] ).length
		const density = ( ( count / words.length ) * 100 ).toFixed( 2 )
		const score = Math.min( this.calculateScore( density ), this.getScore( 'keywordDensity' ) )

		return this.announce( score > 0, score, [ density, count ] )
	}

	/**
	 * Calculate the score from the keyword density.
	 *
	 * @param {string} density The keyword density in percent.
	 *
	 * @return {number} The score.
	 */
	calculateScore( density ) {
		if ( density < 0.5 || density > 2.5 ) {
			return 0
		}

		if ( inRange( density, 0.5, 0.75 ) ) {
			return 2
		}

		if ( inRange( density, 0.76, 1 ) ) {
			return 4
		}

		return 6
	}
}

export default KeywordDensity
