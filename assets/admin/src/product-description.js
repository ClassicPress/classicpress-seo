/**
 * Add the WooCommerce product short description to the content that the
 * SEO analysis reads.
 */
import $ from 'jquery'
import debounce from 'lodash/debounce'
import { addFilter } from '@wordpress/hooks'

class ProductDescription {
	constructor() {
		this.excerpt = $( '#excerpt' )

		// A jQuery object is never undefined, so the hooks always run.
		if ( undefined !== this.excerpt ) {
			this.hooks()
		}
	}

	hooks() {
		addFilter( 'cpseo_content', 'cpseo', this.getContent.bind( this ) )
		this.events()
	}

	/**
	 * Append the short description to the content.
	 *
	 * @param {string} content The content.
	 *
	 * @return {string} The content with the short description.
	 */
	getContent( content ) {
		const excerpt =
			'undefined' !== typeof tinymce && tinymce.activeEditor && 'excerpt' === tinymce.activeEditor.id
				? tinymce.activeEditor.getContent()
				: this.excerpt.val()

		return content + excerpt
	}

	/**
	 * Refresh the analysis when the short description changes.
	 */
	events() {
		if ( 'undefined' !== typeof tinymce && tinymce.activeEditor && undefined !== tinymce.editors.excerpt ) {
			tinyMCE.editors.excerpt.on(
				'keyup change',
				debounce( function() {
					classicSEOApp.refresh( 'content' )
				}, 500 )
			)
		}
	}
}

$( window ).on( 'load', function() {
	new ProductDescription()
} )
