/**
 * External dependencies
 */
import has from 'lodash/has'
import isString from 'lodash/isString'
import isUndefined from 'lodash/isUndefined'

/**
 * Base class for the researches. Each research tests one SEO factor.
 */
class Research {
	/**
	 * Make the result of a research.
	 *
	 * @param {string|boolean} status  The status, or true for "ok" and false for "fail".
	 * @param {number}         score   The score.
	 * @param {Array}          factors The values for the {n} placeholders in the message.
	 *
	 * @return {Object} The result.
	 */
	announce( status, score, factors ) {
		if ( ! isString( status ) ) {
			status = status ? 'ok' : 'fail'
		}

		const result = {
			status,
			message: this.getText( status ),
			score: score || 0,
			hasFactors: false,
		}

		if ( ! isUndefined( factors ) ) {
			result.factors = factors
			result.hasFactors = true
			result.message = result.message.replace( /{(\d+)}/g, ( match, index ) => {
				return isUndefined( factors[ index ] ) ? '' : factors[ index ]
			} )
		}

		return result
	}

	/**
	 * Get the maximum score of a research.
	 *
	 * @param {string} id The research ID.
	 *
	 * @return {number} The score.
	 */
	getScore( id ) {
		return classicSEO.assessor.researchesTests[ id ].score
	}

	/**
	 * Get the message for a status.
	 *
	 * @param {string} status The status.
	 *
	 * @return {string} The message.
	 */
	getText( status ) {
		const id = this.getTextID( status )

		return has( classicSEO.assessor.__, id ) ? classicSEO.assessor.__[ id ] : 'No text found.'
	}

	/**
	 * @param {string} status The status.
	 *
	 * @return {string} The message ID, for example "keywordInTitle.ok".
	 */
	getTextID( status ) {
		return this.prefix + '.' + status
	}

	/**
	 * Run the research. Each research implements this.
	 *
	 * @return {Object} The result.
	 */
	run() {
		throw Error( 'Test unimplemented.' )
	}

	/**
	 * @return {boolean} True if the research applies to the site.
	 */
	isApplicable() {
		return true
	}
}

export default Research
