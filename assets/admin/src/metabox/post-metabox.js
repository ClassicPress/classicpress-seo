/*global wp, classicSEO, Backbone, tinymce, tinyMCE, accounting, woocommerce_admin_meta_boxes, ClipboardJS*/
import $ from 'jquery'
import { debounce } from 'lodash-es'
import Metabox from './metabox'
import GutenbergData from './gutenberg-data'
import registerRichSnippetBlock from './rich-snippet-block'
import isGutenbergAvailable from './utils/is-gutenberg-available'

/**
 * Get the link at the cursor in a TinyMCE editor, and select it.
 *
 * @param {Object} editor The TinyMCE editor.
 *
 * @return {Element} The link element.
 */
function getSelectedLink( editor ) {
	let href, html
	const node = editor.selection.getStart()
	let link = editor.dom.getParent( node, 'a[href]' )

	if ( ! link ) {
		html = editor.selection.getContent( { format: 'raw' } )
		if ( html && -1 !== html.indexOf( '</a>' ) ) {
			href = html.match( /href="([^">]+)"/ )
			if ( href && href[ 1 ] ) {
				link = editor.$( 'a[href="' + href[ 1 ] + '"]', node )[ 0 ]
			}

			if ( link ) {
				editor.selection.select( link )
			}
		}
	}

	return link
}

/**
 * Show the next focus keyword as the link text of a link suggestion.
 *
 * @param {jQuery} title  The suggestion title.
 * @param {jQuery} button The insert button.
 */
function cycleFocusKeyword( title, button ) {
	let index = title.data( 'fkcount' ) || 0
	const keywords = title.data( 'fk' )

	index += 1
	if ( index === keywords.length ) {
		index = 0
	}

	title.find( '>a' ).text( keywords[ index ] )
	title.data( 'fkcount', index )
	button.data( 'text', keywords[ index ] )
}

/**
 * The metabox on the post edit screen.
 */
class PostMetabox extends Metabox {
	initialize() {
		this.elemMetabox = $( '#cpseo_metabox' )
		this.elemSlug = $( '#post_name' )
		this.elemTitle = $( '#title' )
		this.elemDescription = $( '#excerpt' )
		this.elemContent = $( '#content' )
		this.elemPrice = $( '#_sale_price' )
		this.elemRegPrice = $( '#_regular_price' )
		this.researches = false
		this.isGutenbergAvailable = isGutenbergAvailable()

		this.testRequired = {
			title: true,
			description: true,
			url: true,
			content: true,
		}

		this.testOptional = {
			title: true,
			headings: true,
			imagealt: true,
			titleBeginning: true,
			contentBeginning: true,
			keywordDensity: true,
			newKeyword: true,
		}

		this.init()
		this.updateOthers()
		this.postSerpEvents()
		this.primaryTerm()
		this.featuredImage()
		this.linkSuggestions()
		this.richSnippetIcon()

		// Divi builder.
		if ( undefined !== window.ET_PageBuilder ) {
			Backbone.Events.listenTo( window.ET_PageBuilder.Events, 'et-pb-content-updated', () => {
				this.updateDescriptionPreview()
			} )
		}

		if ( this.isGutenbergAvailable ) {
			registerRichSnippetBlock()
			new GutenbergData( this )
		}
	}

	updateSlug( slug ) {
		this.serpPermalinkField.val( slug )
		this.elemSlug.val( slug )
		$( '#editable-post-name' ).text( slug )
		$( '#editable-post-name-full' ).text( slug )

		if ( this.isGutenbergAvailable && slug !== wp.data.select( 'core/editor' ).getEditedPostAttribute( 'slug' ) ) {
			wp.data.dispatch( 'core/editor' ).editPost( { slug } )
		}
	}

	updateOthers() {
		if ( this.isGutenbergAvailable ) {
			return
		}

		// Use the sample permalink slug for a new post. Not for a copy.
		if ( '' === this.elemSlug.val() && $( '#editable-post-name-full' ).length && ! this.elemTitle.val().includes( '(Copy)' ) ) {
			this.elemSlug.val( $( '#editable-post-name-full' ).text() ).trigger( 'input' )
		}

		if ( this.analyzeOnPage ) {
			$( document ).on( 'tinymce-editor-init', () => {
				this.updatePreview()
			} )
		}
	}

	postSerpEvents() {
		if ( this.analyzeOnPage ) {
			this.elemContent.on( 'input change', debounce( () => {
				this.updateDescriptionPreview()
				this.socialFields.updateThumbnailPreview()
			}, 500 ) )

			$( window ).on( 'load', () => {
				if ( ! this.isGutenbergAvailable && 'undefined' !== typeof tinymce && tinymce.activeEditor && undefined !== tinymce.editors.content ) {
					tinyMCE.editors.content.on( 'keyup change', debounce( () => {
						this.updateDescriptionPreview()
						this.socialFields.updateThumbnailPreview()
					}, 500 ) )
				}
			} )
		}

		// Update the permalink when WordPress makes a new sample permalink.
		$( document ).on( 'ajaxComplete', ( event, xhr, settings ) => {
			if ( '/admin-ajax.php' !== settings.url.substr( -15 ) ) {
				return
			}

			if ( 'string' === typeof settings.data && -1 !== settings.data.indexOf( 'action=sample-permalink' ) ) {
				const slug = '' === xhr.responseText ? this.elemTitle.val() : $( '<div>' + xhr.responseText + '</div>' ).find( '#editable-post-name-full' ).text()
				this.serpPermalinkField.val( slug ).trigger( 'input' )
			}
		} )

		// WooCommerce product price.
		this.elemPrice.on( 'input', debounce( () => {
			this.setVariable( 'wc_price', this.getWooCommerceProductPrice() )
			this.updateDescriptionPreview()
		}, 500 ) )

		this.elemRegPrice.on( 'input', debounce( () => {
			this.setVariable( 'wc_price', this.getWooCommerceProductPrice() )
			this.updateDescriptionPreview()
		}, 500 ) )
	}

	getWooCommerceProductPrice() {
		const price = this.elemPrice.val() ? this.elemPrice.val() : this.elemRegPrice.val()

		return accounting.formatMoney( price, {
			symbol: woocommerce_admin_meta_boxes.currency_format_symbol,
			decimal: woocommerce_admin_meta_boxes.currency_format_decimal_sep,
			thousand: woocommerce_admin_meta_boxes.currency_format_thousand_sep,
			precision: woocommerce_admin_meta_boxes.currency_format_num_decimals,
			format: woocommerce_admin_meta_boxes.currency_format,
		} )
	}

	/**
	 * Add the "Make Term Primary" radio buttons to the taxonomy boxes.
	 */
	primaryTerm() {
		const makePrimaryButton = ( taxonomy, value ) => '<span class="cpseo-tooltip"><input class="cpseo-make-primary" value="' + value + '" type="radio" name="cpseo_primary_' + taxonomy + '"><span>Make Term Primary</span></span>'

		$( '[data-primary-term]' ).each( function() {
			const field = $( this )
			const primaryTerm = field.val()
			const taxonomy = field.data( 'primary-term' )
			const metabox = $( '#' + taxonomy + 'div' )
			const checklist = $( '#' + taxonomy + 'checklist' )
			const terms = checklist.find( 'li' )
			const checked = checklist.find( 'input[type="checkbox"]:checked' )

			terms.addClass( 'cpseo-primary-term-li' )
			terms.find( 'input' ).each( function() {
				const input = $( this )
				input.parent().append( makePrimaryButton( taxonomy, input.val() ) )
			} )

			checked.each( function() {
				const term = $( this ).closest( 'li' )
				term.addClass( 'term-checked' )

				if ( taxonomy + '-' + primaryTerm === term.attr( 'id' ) ) {
					term.addClass( 'term-marked-primary' )
					term.find( '>label .cpseo-make-primary' ).prop( 'checked', true )
				}
			} )

			metabox.on( 'click', 'input[type="checkbox"]', function() {
				const term = $( this ).closest( 'li' )
				term.toggleClass( 'term-checked' )

				if ( 1 === checklist.find( 'li.term-checked' ).length || ( term.hasClass( 'term-marked-primary' ) && ! term.hasClass( 'term-checked' ) ) ) {
					const firstChecked = checklist.find( 'li.term-checked:first > label .cpseo-make-primary' )
					if ( firstChecked.length > 0 ) {
						firstChecked.trigger( 'click' )
					} else {
						terms.removeClass( 'term-marked-primary' )
						terms.find( 'input[type="radio"]' ).prop( 'checked', false )
						field.val( '' )
					}
				}
			} )

			metabox.on( 'click', '.cpseo-make-primary', function() {
				const radio = $( this )
				const term = radio.closest( 'li' )

				terms.removeClass( 'term-marked-primary' )
				term.addClass( 'term-marked-primary' )
				field.val( radio.val() )
			} )

			// Terms added with "Add New Category".
			checklist.on( 'wpListAddEnd', function() {
				checklist.find( 'li:not(.cpseo-primary-term-li)' ).addClass( 'cpseo-primary-term-li term-checked' ).find( 'input' ).each( function() {
					const input = $( this )
					input.parent().append( makePrimaryButton( taxonomy, input.val() ) )
				} )
			} )
		} )
	}

	featuredImage() {
		if ( ! this.analyzeOnPage ) {
			return
		}

		let media, lastMedia
		const imageBox = $( '#postimagediv' )
		const imageBoxHandle = imageBox.find( '.hndle' )
		const frame = wp.media.featuredImage.frame()

		frame.on( 'select', () => {
			const image = frame.state().get( 'selection' ).first().toJSON()
			let thumbnail = $( '#cpseo_post_thumbnail' )

			if ( image.width < 200 || image.height < 200 ) {
				if ( 0 === $( '#cpseo_image_warning' ).length ) {
					$( '<div id="cpseo_image_warning" class="notice notice-error notice-alt"><p>' + classicSEO.featuredImageNotice + '</p></div>' ).insertAfter( imageBoxHandle )
				}
			} else {
				$( '#cpseo_image_warning' ).remove()
			}

			if ( thumbnail.length < 1 ) {
				thumbnail = $( '<img id="cpseo_post_thumbnail" />' )
				$( '.facebook-thumbnail', '.cpseo-social-preview-image' ).before( thumbnail )
			}

			thumbnail.attr( 'src', 'large' in image.sizes ? image.sizes.large.url : image.sizes.full.url )
			this.setFeaturedImage( image.alt )
		} )

		$( '#postimagediv' ).on( 'click', '#remove-post-thumbnail', () => {
			$( '#cpseo_image_warning' ).remove()
			$( '#cpseo_post_thumbnail' ).remove()
			this.setFeaturedImage( '' )
		} )

		this.assessor.paper.setThumbnailAlt( imageBox.find( 'img' ).attr( 'alt' ) )
		this.socialFields.updateThumbnailPreview()
		this.seoContentAssessments()

		if ( this.isGutenbergAvailable ) {
			wp.data.subscribe( () => {
				const mediaId = wp.data.select( 'core/editor' ).getEditedPostAttribute( 'featured_media' )
				if ( ! this.isValidMediaId( mediaId ) ) {
					return
				}

				media = wp.data.select( 'core' ).getMedia( mediaId )
				if ( undefined !== media && media !== lastMedia ) {
					lastMedia = media
					this.setFeaturedImage( lastMedia.alt_text )
				}
			} )
		}
	}

	isValidMediaId( id ) {
		return 'number' === typeof id && id > 0
	}

	setFeaturedImage( alt ) {
		this.socialFields.updateThumbnailPreview()
		this.assessor.paper.setThumbnailAlt( alt )
		this.seoContentAssessments()
	}

	linkSuggestions() {
		if ( ! classicSEO.postSettings.linkSuggestions ) {
			return
		}

		$.fn.extend( {
			/**
			 * Insert a link at the cursor of a textarea.
			 *
			 * @param {string} url  The link URL.
			 * @param {string} text The link text, if no text is selected.
			 */
			insertLink( url, text ) {
				const textarea = this[ 0 ]
				let html = ''

				if ( textarea.selectionStart || '0' === textarea.selectionStart ) {
					const start = textarea.selectionStart
					const end = textarea.selectionEnd
					const scrollTop = textarea.scrollTop

					html = '<a href="' + url + '">' + textarea.value.substring( start, end ) + '</a>'
					if ( start === end ) {
						html = '<a href="' + url + '">' + text + '</a>'
					}

					textarea.value = textarea.value.substring( 0, start ) + html + textarea.value.substring( end, textarea.value.length )
					textarea.focus()
					textarea.selectionStart = start + html.length
					textarea.selectionEnd = start + html.length
					textarea.scrollTop = scrollTop
				} else {
					html = '<a href="' + url + '">' + text + '</a>'
					textarea.value += html
					textarea.focus()
				}
			},
		} )

		if ( 'function' === typeof ClipboardJS ) {
			new ClipboardJS( '.suggestion-copy' ).on( 'success', ( event ) => {
				const title = $( event.trigger ).parent().next( '.suggestion-title' )
				const titleHtml = title.html()

				title.text( 'Link Copied' )
				setTimeout( () => {
					title.html( titleHtml )
				}, 1500 )
			} )
		}

		$( window ).on( 'load', () => {
			if ( 'object' !== typeof tinymce ) {
				return true
			}

			let editor = null
			let editorBody = null

			$( '.suggestion-insert' ).on( 'click', function( event ) {
				event.preventDefault()

				const button = $( this )
				if ( button.hasClass( 'clicked' ) ) {
					return true
				}

				if ( null !== tinymce.activeEditor && true !== tinymce.activeEditor.isHidden() ) {
					editor = tinymce.activeEditor
					editorBody = $( editor.getBody() )

					const selection = editor.selection.getContent() || ''
					if ( editorBody.find( 'a[data-mce-selected]' ).length ) {
						const link = getSelectedLink( editor )
						editor.dom.setAttribs( link, { href: button.data( 'url' ) } )

						if ( $( link ).text() !== selection ) {
							editor.insertContent( selection )
						}
					} else if ( selection.length ) {
						editor.insertContent( '<a href="' + button.data( 'url' ) + '">' + selection + '</a>' )
					} else {
						editor.insertContent( '<a href="' + button.data( 'url' ) + '">' + button.data( 'text' ) + '</a>' )
					}
				} else {
					const textarea = $( 'textarea.wp-editor-area:visible' )
					if ( textarea.length ) {
						textarea.first().insertLink( button.data( 'url' ), button.data( 'text' ) )
					}
				}

				const title = button.closest( '.suggestion-item' ).find( '.suggestion-title' )
				const titleHtml = title.html()

				title.text( 'Link Inserted' )
				button.addClass( 'clicked' )
				setTimeout( () => {
					title.html( titleHtml )
					button.removeClass( 'clicked' )

					if ( true === classicSEO.postSettings.useFocusKeyword ) {
						cycleFocusKeyword( title, button )
					}
				}, 1500 )
			} )
		} )

		$( '#cpseo_metabox_link_suggestions' ).find( 'h2' ).append( $( '#cpseo-link-suggestions-tooltip' ).html() )
	}

	/**
	 * Show the icon of the selected rich snippet type on its tab.
	 */
	richSnippetIcon() {
		const icons = {
			off: 'dashicons-image-filter',
			article: 'dashicons-admin-post',
			book: 'dashicons-book-alt',
			course: 'dashicons-welcome-learn-more',
			event: 'dashicons-calendar',
			jobposting: 'dashicons-megaphone',
			local: 'dashicons-store',
			music: 'dashicons-format-audio',
			product: 'dashicons-cart',
			recipe: 'dashicons-carrot',
			restaurant: 'dashicons-palmtree',
			video: 'dashicons-format-video',
			person: 'dashicons-admin-users',
			review: 'dashicons-star-filled',
			service: 'dashicons-admin-generic',
			software: 'dashicons-index-card',
		}

		const tabIcon = $( '.cpseo-tabs-navigation a[href="#setting-panel-richsnippet"] .dashicons' )

		// The All In One Schema Rich Snippets plugin.
		const bsfPostType = $( '#_bsf_post_type' )

		$( '#cpseo_rich_snippet, input[type="radio"][name="cpseo_rich_snippet"]' ).on( 'change', function() {
			const type = 'cpseo_rich_snippet' === $( this ).attr( 'id' ) ? $( this ).val() : $( 'input[type="radio"][name="cpseo_rich_snippet"]:checked' ).val()
			tabIcon.removeClass().addClass( 'dashicons ' + icons[ type ] )

			if ( bsfPostType.length && 'off' !== type ) {
				bsfPostType.val( '0' ).trigger( 'change' )
			}
		} ).trigger( 'change' )

		if ( bsfPostType.length ) {
			const richSnippetSelect = $( '#cpseo_rich_snippet' )
			const richSnippetOff = $( 'input[name="cpseo_rich_snippet"][value="off"]' )

			bsfPostType.on( 'change', () => {
				if ( '0' !== bsfPostType.val() ) {
					richSnippetSelect.val( 'off' ).trigger( 'change' )
					richSnippetOff.prop( 'checked', true ).trigger( 'change' )
				}
			} ).trigger( 'change' )
		}
	}
}

export default PostMetabox
