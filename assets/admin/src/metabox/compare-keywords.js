import $ from 'jquery'

/**
 * The modal that compares focus keywords in Google Trends.
 */
class CompareKeywords {
	constructor( focusKeywords ) {
		this.focusKeywords = focusKeywords
		this.modal = $( '#cpseo-compare-keywords-wrapper' )
		this.holder = this.modal.find( '.cpseo-keywords-fields' )
		this.iframe = this.modal.find( 'iframe.attachments-browser' )
		this.btnCompare = this.modal.find( '.compare-keywords' )
		this.btnAdd = this.modal.find( '.add-new-keywords' )
		this.btnCloseAndUse = this.modal.find( '.use-these-keywords' )
		this.inputKeyword = this.modal.find( '.add-compare-keyword' )

		this.events()
	}

	events() {
		$( '#cpseo-compare-keywords-trigger' ).on( 'click', ( event ) => {
			event.preventDefault()

			const keywords = this.focusKeywords.getFocusKeywords()
			this.holder.html( '' )
			if ( keywords.length ) {
				$.each( keywords, ( index, keyword ) => {
					this.addKeyword( keyword )
				} )
			}

			this.modal.toggle()
			this.btnCompare.trigger( 'click' )
		} )

		this.inputKeyword
			.autocomplete( this.focusKeywords.getAutocompleteOptions() )
			.on( 'autocompleteselect', () => {
				setTimeout( () => {
					this.btnAdd.click()
				}, 11 )
			} )

		this.modal.on( 'click', '.media-modal-close', () => {
			this.modal.toggle()
		} )

		this.btnAdd.on( 'click', () => {
			this.addKeyword( this.inputKeyword.val() )
			if ( '' !== this.inputKeyword.val() ) {
				this.btnCompare.trigger( 'click' )
			}

			this.inputKeyword.val( '' )
		} )

		this.modal.on( 'click', '.remove-keyword', ( event ) => {
			$( event.currentTarget ).parent().remove()
			this.btnCompare.trigger( 'click' )
		} )

		this.btnCloseAndUse.on( 'click', ( event ) => {
			event.preventDefault()
			this.focusKeywords.clearFocusKeywords()
			this.holder.find( 'span.compare-keyword' ).each( ( index, elem ) => {
				const keyword = $( elem ).text().trim()
				if ( keyword ) {
					this.focusKeywords.addFocusKeyword( keyword )
				}
			} )

			this.modal.toggle()
		} )

		this.btnCompare.on( 'click', () => {
			const comparisonItem = []
			this.holder.find( 'span.compare-keyword' ).each( function() {
				const keyword = $( this ).text().trim()
				if ( keyword ) {
					comparisonItem.push( {
						keyword,
						geo: '',
						time: 'today 12-m',
					} )
				}
			} )

			if ( 0 === comparisonItem.length ) {
				this.btnCloseAndUse.addClass( 'hidden' )
				return false
			}

			this.btnCloseAndUse.removeClass( 'hidden' )

			const request = {
				comparisonItem,
				category: 0,
				property: '',
			}

			this.iframe.attr( 'src', this.iframe.data( 'srcbase' ) + '&req=' + encodeURIComponent( JSON.stringify( request ) ) )
			this.btnCompare.addClass( 'loading disabled' ).prop( 'disabled', true )
			setTimeout( () => {
				this.btnCompare.removeClass( 'loading disabled' ).prop( 'disabled', false )
			}, 1000 )
		} )

		this.modal.on( 'click', '.close-popup', ( event ) => {
			event.preventDefault()
			$( '.media-modal-close' ).first().trigger( 'click' )
		} )

		this.inputKeyword.on( 'keydown', ( event ) => {
			if ( 13 === event.keyCode ) {
				event.preventDefault()
				this.btnAdd.trigger( 'click' )
				this.inputKeyword.autocomplete( 'close' )
				return false
			}
		} )
	}

	/**
	 * Check if the modal has a keyword.
	 *
	 * The return in the loop only ends the loop, so this always returns false.
	 * The old code does the same.
	 *
	 * @param {string} keyword The keyword.
	 *
	 * @return {boolean} Always false.
	 */
	isKeywordUsed( keyword ) {
		this.holder.find( 'span.compare-keyword' ).each( ( index, elem ) => {
			if ( $( elem ).text().trim() === keyword ) {
				return true
			}
		} )

		return false
	}

	addKeyword( keyword ) {
		if ( 'string' !== typeof keyword || '' === keyword ) {
			return
		}

		keyword = $.trim( keyword )
		if ( '' === keyword || this.isKeywordUsed( keyword ) || this.holder.find( 'span.compare-keyword' ).length >= 5 ) {
			return
		}

		const row = $( '<div/>' )
		const text = $( '<span class="compare-keyword"></span>' ).text( keyword )
		row.append( text )
		row.append( '<div class="remove-keyword"><span class="dashicons dashicons-no"></span></div>' )
		this.holder.append( row )
	}
}

export default CompareKeywords
