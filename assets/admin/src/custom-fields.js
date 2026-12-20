/**
 * Add the values of custom fields to the content that the SEO analysis reads.
 */
import $ from 'jquery'
import debounce from 'lodash/debounce'
import { addFilter } from '@wordpress/hooks'

class CustomFields {
	constructor() {
		this.fields = this.getFields()
		this.getContent = this.getContent.bind( this )
		this.hooks()
	}

	/**
	 * Get the IDs of the custom fields to analyze.
	 *
	 * @return {Array} Field selectors.
	 */
	getFields() {
		const fields = []
		$( '#the-list > tr:visible' ).each( function( index, row ) {
			const key = $( '#' + row.id + '-key' ).val()
			if ( -1 !== $.inArray( key, classicSEO.analyzeFields ) ) {
				fields.push( '#' + row.id + '-value' )
			}
		} )

		return fields
	}

	hooks() {
		addFilter( 'cpseo_content', 'cpseo', this.getContent )
		this.events()
	}

	/**
	 * Append the custom field values to the content.
	 *
	 * @param {string} content The content.
	 *
	 * @return {string} The content with the field values.
	 */
	getContent( content ) {
		$( this.fields ).each( function( index, field ) {
			content += $( field ).val()
		} )

		return content
	}

	/**
	 * Refresh the analysis when a field changes.
	 */
	events() {
		$( this.fields ).each( function( index, field ) {
			$( field ).on(
				'keyup change',
				debounce( function() {
					classicSEOApp.refresh( 'content' )
				}, 500 )
			)
		} )
	}
}

$( window ).on( 'load', function() {
	new CustomFields()
} )
