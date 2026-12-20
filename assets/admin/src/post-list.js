/**
 * Post list: edit the SEO columns in place and in bulk.
 */
import $ from 'jquery'

const postList = {
	init() {
		this.addButtons()
		this.editingEvents()
		this.saveEvents()
	},

	addButtons() {
		const headers = $( '#cpseo_seo_details, #cpseo_title, #cpseo_description, #cpseo_image_alt, #cpseo_image_title' )
		headers.each( function() {
			const $this = $( this )

			$this.append( ' <a href=#" class="dashicons dashicons-edit" title="' + classicSEO.bulkEditTitle + '"></a>' )
			$this.wrapInner( '<span/>' )
			$this.append(
				' <span><a href="#" class="button button-primary button-small cpseo-column-save-all">' +
					classicSEO.buttonSaveAll +
					'</a> <a href="#" class="button-link button-link-delete cpseo-column-cancel-all">' +
					classicSEO.buttonCancel +
					'</a></span>'
			)
		} )

		headers.on( 'click', '.dashicons-edit, .cpseo-column-cancel-all', function( event ) {
			event.preventDefault()
			const header = $( this ).closest( 'th' )

			if ( $( this ).hasClass( 'cpseo-column-cancel-all' ) ) {
				headers.removeClass( 'bulk-editing' )
				$( '.cpseo-column-cancel', 'td.bulk-editing.dirty' ).trigger( 'click' )
				$( 'td.bulk-editing' ).removeClass( 'bulk-editing' )
			} else {
				header.toggleClass( 'bulk-editing' )
				$( 'td.column-' + header.attr( 'id' ) ).toggleClass( 'bulk-editing' )
			}
		} )
	},

	editingEvents() {
		$( '.cpseo-column-value' )
			.on( 'input', function() {
				const $this = $( this )
				const td = $this.closest( 'td' )

				if ( $this.text() !== $this.prev().text() ) {
					td.addClass( 'dirty' )
				} else {
					td.removeClass( 'dirty' )
				}
			} )
			.on( 'keypress', function( event ) {
				if ( 13 === event.keyCode ) {
					$( this ).parent().find( '.cpseo-column-save' ).trigger( 'click' )
					return false
				}
			} )

		$( '.cpseo-column-cancel' ).on( 'click', function( event ) {
			event.preventDefault()
			const td = $( this ).closest( 'td' )

			td.removeClass( 'dirty' )
			let display = td.find( '.cpseo-column-value' ).prev( '.cpseo-column-display' )
			if ( display.find( 'span' ).length ) {
				display = display.find( 'span' )
			}
			td.find( '.cpseo-column-value' ).text( display.text() )
		} )
	},

	saveEvents() {
		const self = this

		$( '.cpseo-column-save-all' ).on( 'click', function( event ) {
			event.preventDefault()

			const data = {}
			const columns = []

			$( '.dirty.bulk-editing' ).each( function() {
				const column = $( this )
				const postID = parseInt( column.closest( 'tr' ).attr( 'id' ).replace( 'post-', '' ) )
				const valueField = column.find( '.cpseo-column-value' )

				columns.push( column )
				data[ postID ] = data[ postID ] || {}
				data[ postID ][ valueField.data( 'field' ) ] = valueField.text()
			} )

			self.save( data ).done( function( results ) {
				if ( results.success ) {
					columns.forEach( function( column ) {
						self.setColumn( column )
					} )

					$( '.cpseo-column-cancel-all', '#cpseo_seo_details' ).trigger( 'click' )
				}
			} )
		} )

		$( '.cpseo-column-save' ).on( 'click', function( event ) {
			event.preventDefault()

			const column = $( this ).closest( '.dirty' )
			const postID = parseInt( column.closest( 'tr' ).attr( 'id' ).replace( 'post-', '' ) )
			const valueField = column.find( '.cpseo-column-value' )

			const data = {}
			data[ postID ] = {}
			data[ postID ][ valueField.data( 'field' ) ] = valueField.text()

			self.save( data ).done( function( results ) {
				if ( results.success ) {
					self.setColumn( column )
				}
			} )
		} )
	},

	setColumn( column ) {
		column.removeClass( 'dirty bulk-editing' )
		let display = column.find( '.cpseo-column-value' ).prev( '.cpseo-column-display' )
		if ( display.find( 'span' ).length ) {
			display = display.find( 'span' )
		}
		display.text( column.find( '.cpseo-column-value' ).text() )
	},

	save( rows ) {
		return $.ajax( {
			url: ajaxurl,
			type: 'POST',
			dataType: 'json',
			data: {
				action: 'cpseo_bulk_edit_columns',
				security: classicSEO.security,
				rows,
			},
		} )
	},
}

$( function() {
	postList.init()
} )
