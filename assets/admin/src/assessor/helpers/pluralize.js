/**
 * Internal dependencies
 */
import { uncountables, pluralizationRules, irregularRules } from '../config/pluralize'

/**
 * Make the plural form of English words.
 */
class Pluralize {
	constructor() {
		this.irregularSingles = {}
		this.irregularPlurals = {}
		this.uncountables = uncountables
		this.pluralizationRules = pluralizationRules
		this.generateIrregularRules()
	}

	/**
	 * Fill the maps of irregular words.
	 */
	generateIrregularRules() {
		irregularRules.forEach( ( [ single, plural ] ) => {
			this.irregularSingles[ single ] = plural
			this.irregularPlurals[ plural ] = single
		} )
	}

	/**
	 * Get the plural form of a word.
	 *
	 * @param {string} word The word.
	 *
	 * @return {string} The plural form.
	 */
	get( word ) {
		if ( ! word.length ) {
			return word
		}

		const token = word.toLowerCase()

		// The original code discards these results, so irregular words go
		// through the rules below. Keep this to give the same results.
		if ( this.irregularPlurals.hasOwnProperty( token ) ) {
			this.restoreCase( word, token )
		}

		if ( this.irregularSingles.hasOwnProperty( token ) ) {
			this.restoreCase( word, this.irregularSingles[ token ] )
		}

		if ( this.uncountables.hasOwnProperty( token ) ) {
			return word
		}

		// Use the last rule that matches.
		for ( let index = this.pluralizationRules.length; index--; ) {
			const rule = this.pluralizationRules[ index ]
			if ( rule[ 0 ].test( word ) ) {
				return this.replace( word, rule )
			}
		}

		return word
	}

	/**
	 * Give a token the letter case of a word.
	 *
	 * @param {string} word  The word with the case to copy.
	 * @param {string} token The token to change.
	 *
	 * @return {string} The token with the letter case of the word.
	 */
	restoreCase( word, token ) {
		if ( word === token ) {
			return token
		}

		if ( word === word.toUpperCase() ) {
			return token.toUpperCase()
		}

		if ( word[ 0 ] === word[ 0 ].toUpperCase() ) {
			return token[ 0 ].toUpperCase() + token.substr( 1 ).toLowerCase()
		}

		return token.toLowerCase()
	}

	/**
	 * Apply a rule to a word.
	 *
	 * @param {string} word The word.
	 * @param {Array}  rule The rule: [ pattern, replacement ].
	 *
	 * @return {string} The changed word.
	 */
	replace( word, rule ) {
		return word.replace( rule[ 0 ], ( ...args ) => {
			// The second argument is the first group (or the offset).
			const [ match, index ] = args
			const result = this.interpolate( rule[ 1 ], args )

			return this.restoreCase( '' === match ? word[ index - 1 ] : match, result )
		} )
	}

	/**
	 * Fill the $n groups of a replacement string.
	 *
	 * @param {string} text The replacement string.
	 * @param {Array}  args The arguments of the replace callback.
	 *
	 * @return {string} The filled string.
	 */
	interpolate( text, args ) {
		return text.replace( /\$(\d{1,2})/g, ( match, index ) => args[ index ] || '' )
	}
}

export default new Pluralize()
