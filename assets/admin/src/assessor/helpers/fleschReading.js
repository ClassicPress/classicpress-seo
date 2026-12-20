/**
 * External dependencies
 */
import map from 'lodash/map'
import sum from 'lodash/sum'

/**
 * Internal dependencies
 */
import getWords from './getWords'
import stripNumbers from './stripNumbers'
import countSentences from './countSentences'
import countSyllables from './countSyllables'

/**
 * Calculate the Flesch reading ease of a text.
 */
class FleschReading {
	/**
	 * Remove the results of the last calculation.
	 */
	reset() {
		delete this.data
		delete this.ease
		delete this.kincaid
	}

	/**
	 * Calculate the scores of a text.
	 *
	 * @param {string} text The text.
	 *
	 * @return {boolean|undefined} False if there is nothing to calculate.
	 */
	calculate( text ) {
		this.reset()
		if ( '' === text ) {
			return false
		}

		text = stripNumbers( text )
		const words = getWords( text )
		const sentenceCount = countSentences( text )
		const wordCount = words.length

		if ( 0 === sentenceCount || 0 === wordCount ) {
			return false
		}

		const syllableCount = sum( map( words, countSyllables ) )

		this.data = {
			sentences: sentenceCount,
			words: wordCount,
			syllables: syllableCount,
		}
		this.ease = this.fleschEase( sentenceCount, wordCount, syllableCount ).toFixed( 2 )
		this.kincaid = this.fleschKincaid( sentenceCount, wordCount, syllableCount ).toFixed( 2 )
	}

	/**
	 * Flesch reading ease score.
	 *
	 * @param {number} sentences The number of sentences.
	 * @param {number} words     The number of words.
	 * @param {number} syllables The number of syllables.
	 *
	 * @return {number} The score.
	 */
	fleschEase( sentences, words, syllables ) {
		return 206.835 - ( 1.015 * ( words / sentences ) ) - ( 84.6 * ( syllables / words ) )
	}

	/**
	 * Flesch-Kincaid grade level.
	 *
	 * @param {number} sentences The number of sentences.
	 * @param {number} words     The number of words.
	 * @param {number} syllables The number of syllables.
	 *
	 * @return {number} The grade level.
	 */
	fleschKincaid( sentences, words, syllables ) {
		return ( 0.39 * ( words / sentences ) ) + ( 11.8 * ( syllables / words ) ) - 15.59
	}
}

export default new FleschReading()
