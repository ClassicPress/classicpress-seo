/**
 * External dependencies
 */
import $ from 'jquery'

/**
 * Internal dependencies
 */
import Research from '../Research'

/**
 * Test that no other post uses the focus keyword. The test asks the server,
 * so the first result is "looking" and the check list updates later.
 */
class KeywordNotUsed extends Research {
	constructor() {
		super()
		this.prefix = 'keywordNotUsed'
		this.keywordsChecked = {}
	}

	run( paper ) {
		const keyword = paper.getLower( 'keyword' ).trim()
		if ( ! keyword ) {
			return this.announce( 'empty', 0 )
		}

		if ( undefined !== this.keywordsChecked[ keyword ] ) {
			return this.announce( this.keywordsChecked[ keyword ], 0 )
		}

		this.keywordsChecked[ keyword ] = true
		$.ajax( {
			url: classicSEO.ajaxurl,
			type: 'GET',
			data: {
				keyword,
				action: 'cpseo_is_keyword_new',
				security: classicSEO.security,
				objectID: classicSEO.objectID,
				objectType: classicSEO.objectType,
			},
		} ).done( ( response ) => {
			this.keywordsChecked[ keyword ] = response.isNew

			const result = this.announce( response.isNew, this.getScore( 'keywordNotUsed' ) )
			const check = $( '.seo-check-' + this.prefix )
			check.removeClass( 'test-ok test-fail test-empty test-looking' )
			check.addClass( 'test-' + result.status )
			check.find( 'span:eq(0)' ).html( result.message )

			this.changeKeywordInLink( keyword )
		} )

		return this.announce( 'looking', 0 )
	}

	/**
	 * Put the keyword in the link that lists the posts with this keyword.
	 *
	 * @param {string} keyword The focus keyword.
	 */
	changeKeywordInLink( keyword ) {
		const link = $( '.focus-keyword-link' )
		if ( link.length ) {
			link.attr( 'href', link.attr( 'href' )
				.replace( '%focus_keyword%', keyword )
				.replace( '%post_type%', classicSEO.objectType )
				.replace( '%yaxonomy%', classicSEO.objectType ) )
		}
	}
}

export default KeywordNotUsed
