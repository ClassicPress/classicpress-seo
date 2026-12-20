/*global classicSEO*/
import $ from 'jquery'
import { debounce } from 'lodash-es'

/**
 * The focus keyword field. It uses jQuery tagEditor.
 */
class FocusKeywords {
	constructor( metabox ) {
		this.elem = $( '#cpseo_focus_keyword' )

		const updateFocusKeywords = debounce( () => {
			metabox.updateFocusKeywords()
		}, 200 )

		const assessNewKeyword = debounce( ( editor, keyword ) => {
			const tag = editor.find( 'li:last' ).prev()
			const results = metabox.assessor.assessFocusKeyword( {
				elem: tag,
				isPrimary: false,
				keyword,
			} )

			metabox.checkList.setSecondaryKeywordStatus( results, tag )
		}, 200 )

		// Assess the secondary keywords when the content is loaded.
		this.elem.on( 'content-loaded', () => {
			const list = this.elem.next( 'ul' )
			const keywords = this.getFocusKeywords()

			$( list ).find( 'li:gt(1)' ).each( function() {
				const tag = $( this )
				const results = metabox.assessor.assessFocusKeyword( {
					elem: tag,
					isPrimary: false,
					keyword: keywords[ tag.index() - 1 ],
				} )

				metabox.checkList.setSecondaryKeywordStatus( results, tag )
			} )
		} )

		this.elem.tagEditor( {
			autocomplete: classicSEO.isUserRegistered ? this.getAutocompleteOptions() : null,
			sortable: true,
			placeholder: this.elem.attr( 'placeholder' ),
			forceLowercase: false,

			onChange( field, editor, tags ) {
				if ( 1 === tags.length ) {
					editor.find( 'li:not(.placeholder)' ).last().addClass( 'selected-fk' )
				} else {
					editor.find( '.selected-fk' ).removeClass( 'selected-fk' )
				}

				updateFocusKeywords()
			},

			onSelect( tag, editor ) {
				const item = tag.parent()
				if ( item.hasClass( 'selected-fk' ) || '' === tag.html() ) {
					return true
				}

				if ( editor.find( '.tag-editor-tag.active' ).length ) {
					editor.find( 'input' ).blur()
				}

				item.addClass( 'selected-fk' ).siblings().removeClass( 'selected-fk' )
				updateFocusKeywords()

				return false
			},

			beforeTagDelete( field, editor, tags ) {
				if ( 1 !== tags.length && field.hasClass( 'selected-fk' ) ) {
					editor.find( '>li' ).eq( 1 ).addClass( 'selected-fk' )
				}

				return true
			},

			beforeTagSave( field, editor, tags, tag, value ) {
				if ( 0 !== tags.length && value ) {
					assessNewKeyword( editor, value )
					return value
				}
			},
		} )

		this.elem.next().find( '>li:not(.placeholder)' ).eq( 1 ).addClass( 'selected-fk' )

		// Show the field description below the tags.
		const wrapper = this.elem.parent()
		wrapper.append( wrapper.find( '.cmb2-metabox-description' ) )
	}

	getAutocompleteOptions() {
		return {
			minLength: 2,
			source( request, response ) {
				$.ajax( {
					url: 'https://CHANGEME.com/wp-json/CHANGEME/v1/getLongTailKeywords',
					data: {
						keyword: request.term,
						locale: classicSEO.locale,
					},
					success( data ) {
						response( $.map( data, ( item ) => ( {
							value: $( '<span>' ).html( item[ 0 ] ).text(),
						} ) ) )
					},
				} )
			},
		}
	}

	getFocusKeywords() {
		const editor = this.elem.tagEditor( 'getTags' )[ 0 ]
		return editor ? editor.tags : []
	}

	/**
	 * Get the selected focus keyword.
	 *
	 * @return {Object} The keyword, its tag element, and if it is the primary keyword.
	 */
	getFocusKeyword() {
		const editor = this.elem.tagEditor( 'getTags' )[ 0 ]
		if ( ! editor ) {
			return {
				isPrimary: true,
				keyword: '',
			}
		}

		const selected = editor.editor.find( '.selected-fk' ).first()
		if ( selected.length ) {
			return {
				elem: selected,
				isPrimary: 1 === selected.index(),
				keyword: selected.find( '.tag-editor-tag' ).text(),
			}
		}

		if ( editor.tags.length ) {
			return {
				isPrimary: true,
				keyword: editor.tags[ 0 ],
			}
		}

		return {
			isPrimary: true,
			keyword: '',
		}
	}

	clearFocusKeywords() {
		this.elem.tagEditor( 'clearTags' )
	}

	addFocusKeyword( keyword ) {
		if ( this.getFocusKeywords().length < classicSEO.maxTags ) {
			this.elem.tagEditor( 'addTag', keyword )
		}
	}
}

export default FocusKeywords
