/**
 * Count the syllables in a word.
 *
 * @param {string} word The word.
 *
 * @return {number} The number of syllables.
 */
export default ( word ) => {
	word = word.toLowerCase()
	if ( word.length <= 3 ) {
		return 1
	}

	const vowels = word
		.replace( /(?:[^laeiouy]es|ed|lle|[^laeiouy]e)$/, '' )
		.replace( /^y/, '' )
		.match( /[aeiouy]{1,2}/g )

	return null === vowels ? 0 : vowels.length
}
