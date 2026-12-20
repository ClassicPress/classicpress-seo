/**
 * External dependencies
 */
import uniq from 'lodash/uniq'
import includes from 'lodash/includes'
import isUndefined from 'lodash/isUndefined'

/**
 * Make the combinations of a keyword with the plural forms of its words.
 *
 * @param {Map} plurals Map of each keyword word to its plural form.
 *
 * @return {Array} The keyword combinations.
 */
export default ( plurals ) => {
	const words = Array.from( plurals.keys() )
	const wordCount = words.length
	const combinations = []

	const addCombinations = ( combinationWords ) => {
		plurals.forEach( ( plural, word ) => {
			if ( plural !== word && ! includes( combinationWords, plural ) ) {
				combinations.push( combinationWords.join( ' ' ).replace( word, plural ) )
			}
		} )
	}

	combinations.push( words.join( ' ' ) )
	for ( let index = 0; index < wordCount * wordCount; index++ ) {
		if ( ! isUndefined( combinations[ index ] ) ) {
			addCombinations( combinations[ index ].split( ' ' ) )
		}
	}

	combinations.push( Array.from( plurals.values() ).join( ' ' ) )

	return uniq( combinations )
}
