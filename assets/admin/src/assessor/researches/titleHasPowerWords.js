/**
 * External dependencies
 */
import includes from 'lodash/includes'

/**
 * Internal dependencies
 */
import Research from '../Research'

/**
 * Test that the SEO title has a power word.
 */
class TitleHasPowerWords extends Research {
	constructor() {
		super()
		this.prefix = 'titleHasPowerWords'
	}

	run( paper ) {
		const title = paper.getLower( 'title' )
		const powerWordCount = classicSEO.assessor.powerWords.filter( ( word ) => includes( title, word ) ).length
		const hasPowerWords = powerWordCount > 0

		if ( '' === title ) {
			return this.announce( 'empty', 0 )
		}

		return this.announce( hasPowerWords, hasPowerWords ? this.getScore( 'titleHasPowerWords' ) : 0, [ powerWordCount ] )
	}

	isApplicable() {
		return 'en' === classicSEO.locale
	}
}

export default TitleHasPowerWords
