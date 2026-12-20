/**
 * External dependencies
 */
import includes from 'lodash/includes'

/**
 * Internal dependencies
 */
import Research from '../Research'
import escapeRegex from '../helpers/escapeRegex'

/**
 * Test that the focus keyword is in the alt text of an image.
 */
class KeywordInImageAlt extends Research {
	constructor() {
		super()
		this.prefix = 'keywordInImageAlt'
	}

	run( paper ) {
		if ( '' === paper.get( 'keyword' ) || ( '' === paper.get( 'content' ) && '' === paper.get( 'thumbnailAlt' ) ) ) {
			return this.announce( 'empty', 0 )
		}

		// Remove the repeated words from the keyword.
		const keyword = paper.getLower( 'keyword' )
			.split( ' ' )
			.filter( ( word, index, words ) => ! ~words.indexOf( word, index + 1 ) )
			.join( ' ' )

		let regex = new RegExp( '<img[^>]*alt=[\'"][^\'"]*' + escapeRegex( keyword ).replace( / /g, '.*' ) + '[^\'"]*[\'"]', 'gi' )
		let hasKeyword = null !== paper.getLower( 'content' ).match( regex ) || includes( paper.getLower( 'thumbnailAlt' ), keyword )

		// Images with an empty alt text get the default alt text from the settings.
		if ( ! hasKeyword && classicSEO.assessor.imgAlt ) {
			regex = /<img.*? alt=""(?!alt)[^>]*>/gi
			hasKeyword = ( null !== paper.getLower( 'content' ).match( regex ) || '' === paper.getLower( 'thumbnailAlt' ) ) &&
				includes( classicSEOApp.metabox.swapVars( classicSEO.assessor.imgAlt ).toLowerCase(), keyword )
		}

		// A gallery can have images with the keyword in the alt text.
		if ( ! hasKeyword ) {
			regex = /\[gallery( [^\]]+?)?\]/gi
			hasKeyword = null !== paper.getLower( 'content' ).match( regex ) && 'gallery'
		}

		return this.announce( hasKeyword, hasKeyword ? this.getScore( 'keywordInImageAlt' ) : 0 )
	}
}

export default KeywordInImageAlt
