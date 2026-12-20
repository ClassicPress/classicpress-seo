/*global classicSEO, classicSEOApp, classicSEOAdmin, Assessor*/
import $ from 'jquery'
import { debounce, filter, includes, isUndefined } from 'lodash-es'
import './jquery/highlight'
import './jquery/length-indicator'
import CheckList from './checklist'
import SocialFields from './social-fields'
import FocusKeywords from './focus-keywords'
import CompareKeywords from './compare-keywords'
import sanitizeSlug from './utils/sanitize-slug'
import removeTags from './utils/remove-tags'
import getParagraphs from './utils/get-paragraphs'

/**
 * Base class for the post, term and user metaboxes.
 *
 * A subclass sets the editor elements in initialize() and then calls init().
 */
class Metabox {
	init() {
		this.title = ''
		this.permalink = ''
		this.description = ''
		this.variableMap = null
		this.analyzeOnPage = null !== document.getElementById( 'cpseo-serp-checklist' )
		this.shouldAssess = false
		this.primaryResult = {}

		// SERP preview.
		this.serpCanonical = this.elemMetabox.find( '#cpseo_canonical_url' )
		this.serpTitleField = this.elemMetabox.find( '#cpseo_title' )
		this.serpPermalinkField = this.elemMetabox.find( '#cpseo_permalink' )
		this.serpDescriptionField = this.elemMetabox.find( '#cpseo_description' )
		this.serpWrapper = this.elemMetabox.find( '.serp-preview' )
		this.serpBg = this.elemMetabox.find( '.serp-preview-bg input' )
		this.serpTitle = this.serpWrapper.find( '.serp-title' )
		this.serpPermalink = this.serpWrapper.find( '.serp-url' )
		this.serpDescription = this.serpWrapper.find( '.serp-description' )
		this.desktopSnippet = this.serpWrapper.find( '.serp-snippet-data' )

		this.assessor = new Assessor( {
			elemContent: this.elemContent,
			researches: this.researches,
		} )

		if ( this.analyzeOnPage ) {
			this.checkList = new CheckList( this )
		}

		this.socialFields = new SocialFields( this )
		this.focusKeywords = new FocusKeywords( this )
		this.compareKeywords = new CompareKeywords( this.focusKeywords )

		this.wrapInGroup()
		this.serpEvents()
		this.updateEvents()
		this.updatePreview()
		this.initLengthIndicator()
		classicSEOAdmin.variableInserter( false )
	}

	wrapInGroup() {
		this.serpTitle.wrap( '<div class="group"></div>' )
		this.serpPermalink.wrap( '<div class="group"></div>' )
		this.serpDescription.wrap( '<div class="group"></div>' )
		$( '.cmb2-id-cpseo-title' ).insertAfter( this.serpTitle )
		$( '.cmb2-id-cpseo-permalink' ).insertAfter( this.serpPermalink )
		$( '.cmb2-id-cpseo-description' ).insertAfter( this.serpDescription )
		$( '.group', this.serpWrapper ).prepend( '<span class="dashicons dashicons-no-alt serp-close"></span>' )
	}

	initLengthIndicator() {
		this.serpTitleField.lengthIndicator( {
			minLength: 15,
			maxLength: 60,
			source: this.serpTitle,
		} )

		this.serpPermalinkField.lengthIndicator( {
			minLength: 5,
			maxLength: 75,
			source: this.serpPermalink,
		} )

		this.serpDescriptionField.lengthIndicator( {
			minLength: 80,
			maxLength: 160,
			source: this.serpDescription,
		} )
	}

	serpEvents() {
		const deviceButtons = this.elemMetabox.find( '.cpseo-select-device' )

		deviceButtons.on( 'click', ( event ) => {
			event.preventDefault()

			const button = $( event.currentTarget )
			const isActive = button.hasClass( 'active' )
			const setPreviewMode = ( mode ) => {
				switch ( mode ) {
					case 'desktop-preview':
						this.serpWrapper.removeClass( 'mobile-preview' )
						this.serpWrapper.addClass( 'desktop-preview expanded-preview' )
						break
					case 'mobile-preview':
						this.serpWrapper.removeClass( 'desktop-preview' )
						this.serpWrapper.addClass( 'mobile-preview expanded-preview' )
						break
					default:
						this.serpWrapper.removeClass( 'mobile-preview expanded-preview' )
						this.serpWrapper.addClass( 'desktop-preview' )
				}
			}

			deviceButtons.removeClass( 'active' )
			if ( isActive ) {
				setPreviewMode( 'normal' )
			} else if ( button.hasClass( 'device-desktop' ) ) {
				setPreviewMode( 'desktop-preview' )
				button.addClass( 'active' )
			} else if ( button.hasClass( 'device-mobile' ) ) {
				setPreviewMode( 'mobile-preview' )
				button.addClass( 'active' )
			}
		} )

		// True while the SERP edit fields are hidden.
		let isHidden = true
		const editSnippet = this.elemMetabox.find( '.cpseo-edit-snippet' )

		this.serpWrapper.find( '.serp-preview-body' ).on( 'click', () => {
			if ( this.serpWrapper.hasClass( 'expanded-preview' ) ) {
				this.serpWrapper.removeClass( 'expanded-preview mobile-preview' )
				deviceButtons.removeClass( 'active' )
				if ( isHidden ) {
					this.elemMetabox.find( '.cpseo-ui .cpseo-edit-snippet:first-child' ).trigger( 'click' )
				}
			}
		} )

		this.elemMetabox.on( 'click', '.cpseo-edit-snippet', ( event ) => {
			event.preventDefault()
			editSnippet.toggleClass( 'hidden active' )
			this.desktopSnippet.toggle()

			isHidden = ! isHidden
			const clickEvent = {
				type: 'click',
				isHidden,
			}

			this.serpTitle.trigger( clickEvent )
			this.serpPermalink.trigger( clickEvent )
			this.serpDescription.trigger( clickEvent )
		} )

		this.elemMetabox.on( 'click', '.serp-title, .serp-url, .serp-description, .serp-close', ( event ) => {
			event.preventDefault()

			const group = $( event.target ).parent()
			if ( 'isHidden' in event ) {
				group.toggleClass( 'active', ! event.isHidden )
				return
			}

			group.toggleClass( 'active' )
			if ( 0 === this.serpWrapper.find( '.group.active' ).length && editSnippet.hasClass( 'active' ) ) {
				isHidden = ! isHidden
				editSnippet.toggleClass( 'hidden active' )
			}

			if ( 3 === this.serpWrapper.find( '.group.active' ).length && ! editSnippet.hasClass( 'active' ) ) {
				isHidden = false
				editSnippet.toggleClass( 'hidden active' )
			}
		} )

		// Robots meta: noindex and index are exclusive.
		const robotsNoindex = $( '#cpseo_robots1' )
		const robotsIndex = $( '#cpseo_robots2' )

		robotsNoindex.on( 'change', () => {
			if ( robotsNoindex.is( ':checked' ) ) {
				this.serpWrapper.addClass( 'noindex-preview' )
				robotsIndex.prop( 'checked', false ).trigger( 'change' )
			} else {
				this.serpWrapper.removeClass( 'noindex-preview' )
			}
		} )

		robotsIndex.on( 'change', () => {
			if ( robotsIndex.is( ':checked' ) ) {
				this.serpWrapper.addClass( 'noindex-preview' )
				robotsNoindex.prop( 'checked', false )
			} else {
				this.serpWrapper.removeClass( 'noindex-preview' )
			}
		} ).trigger( 'change' )

		$( 'textarea[data-autoresize]' ).each( function() {
			const textarea = $( this )
			textarea.on( 'keyup input', function() {
				textarea.css( 'height', 'auto' ).css( 'height', textarea.prop( 'scrollHeight' ) )
			} )
		} )
	}

	updateEvents() {
		// Enter in a SERP field closes the field.
		const closeOnEnter = function( event ) {
			if ( 13 === event.which || 13 === event.keyCode ) {
				event.preventDefault()
				$( event.target ).closest( '.cmb-row' ).prev().trigger( 'click' )
				return false
			}
		}

		this.serpTitleField
			.on( 'input', debounce( () => {
				this.updateTitlePreview()
			}, 500 ) )
			.on( 'keypress', closeOnEnter )

		this.elemTitle.on( 'input', debounce( () => {
			this.setVariable( 'title', this.elemTitle.val() )
			this.setVariable( 'term', this.elemTitle.val() )
			this.setVariable( 'author', this.elemTitle.val() )
			this.setVariable( 'name', this.elemTitle.val() )
			this.updateTitlePreview()
		}, 500 ) )

		this.serpPermalinkField
			.val( this.serpPermalinkField.val() || this.elemSlug.val() )
			.on( 'input', debounce( () => {
				const slug = decodeURIComponent( this.serpPermalinkField.val() )
				this.updateSlug( slug )
				this.updatePermalinkPreview()
			}, 500 ) )
			.on( 'blur', () => {
				const slug = sanitizeSlug( this.serpPermalinkField.val() )
				this.updateSlug( slug )
			} )
			.on( 'keypress', closeOnEnter )

		this.elemSlug.on( 'input', debounce( () => {
			this.serpPermalinkField.val( this.elemSlug.val() ).trigger( 'input' )
		}, 500 ) )

		this.serpDescriptionField
			.on( 'input', debounce( () => {
				this.updateDescriptionPreview()
			}, 500 ) )
			.on( 'keypress', closeOnEnter )

		this.elemDescription.on( 'input', debounce( () => {
			this.updateDescriptionPreview()
		}, 500 ) )
	}

	updateSlug( slug ) {
		this.serpPermalinkField.val( slug )
		this.elemSlug.val( slug )
	}

	/**
	 * Run the assessments for one part of the snippet.
	 *
	 * @param {string} type One of title, permalink, description or content.
	 */
	seoAssessments( type ) {
		if ( false === this.shouldAssess ) {
			return
		}

		let results = null
		if ( 'title' === type ) {
			results = this.assessor.assessTitle( this.title )
		} else if ( 'permalink' === type ) {
			results = this.assessor.assessPermalink( this.permalink )
		} else if ( 'description' === type ) {
			this.assessor.paper.setDescription( this.description )
			results = this.assessor.assessFocusKeyword( this.focusKeywords.getFocusKeyword() )
		} else if ( 'content' === type ) {
			results = this.assessor.assessContent( this.description )
		}

		this.setKeywordStatus( results )
	}

	seoTitleAssessments() {
		this.seoAssessments( 'title' )
	}

	seoPermalinkAssessments() {
		this.seoAssessments( 'permalink' )
	}

	seoFocusKeywordAssessments() {
		this.seoAssessments( 'description' )
	}

	seoContentAssessments() {
		this.seoAssessments( 'content' )
	}

	seoAssessAll() {
		if ( false === this.shouldAssess ) {
			return
		}

		this.assessor.paper.setTitle( this.title )
		this.assessor.paper.setPermalink( this.permalink )
		this.assessor.paper.setKeyword( this.focusKeywords.getFocusKeyword().keyword )
		this.assessor.paper.setDescription( this.description )

		const results = this.assessor.runAll()
		this.setKeywordStatus( results )
	}

	/**
	 * Show the assessment results in the checklist and the keyword scores.
	 *
	 * @param {Object} results The assessor results.
	 */
	setKeywordStatus( results ) {
		if ( false === this.analyzeOnPage ) {
			return
		}

		const focusKeyword = this.focusKeywords.getFocusKeyword()
		if ( focusKeyword.isPrimary || undefined === focusKeyword.elem ) {
			this.checkList.elem.show()
			this.checkList.display( results )
		} else {
			// A secondary keyword uses only the keyword and content tests.
			const secondaryResults = {
				keywordDensity: results.keywordDensity,
				keywordInContent: results.keywordInContent,
				keywordInSubheadings: results.keywordInSubheadings,
				lengthContent: results.lengthContent,
				linksHasExternals: results.linksHasExternals,
				linksHasInternal: results.linksHasInternal,
				linksNotAllExternals: results.linksNotAllExternals,
				calculateFleschReading: results.calculateFleschReading,
				contentHasAssets: results.contentHasAssets,
				titleHasPowerWords: results.titleHasPowerWords,
				titleHasNumber: results.titleHasNumber,
				titleSentiment: results.titleSentiment,
			}

			if ( 'post' !== classicSEO.objectType ) {
				this.checkList.elem.hide()
			}

			this.checkList.hidePrimary()
			this.checkList.display( secondaryResults )

			delete secondaryResults.titleHasPowerWords
			delete secondaryResults.titleHasNumber
			delete secondaryResults.titleSentiment
			this.checkList.setSecondaryKeywordStatus( secondaryResults, focusKeyword.elem )

			delete results.keywordDensity
			delete results.keywordInContent
			delete results.keywordInSubheadings
			delete this.primaryResult.keywordInTitle
			delete this.primaryResult.keywordInMetaDescription
			delete this.primaryResult.keywordInPermalink
			delete this.primaryResult.keywordIn10Content
			delete this.primaryResult.keywordInImageAlt
			delete this.primaryResult.keywordNotUsed
			delete this.primaryResult.titleStartWithKeyword
		}

		this.primaryResult = $.extend( {}, this.primaryResult, results )
		this.checkList.setPrimaryKeywordStatus(
			this.primaryResult,
			this.focusKeywords.elem.next().find( '>li:not(.placeholder)' ).eq( 1 )
		)
	}

	updatePreview() {
		this.updateTitlePreview()
		this.updatePermalinkPreview()
		this.updateDescriptionPreview()
		this.shouldAssess = this.analyzeOnPage
		this.seoAssessAll()
		this.focusKeywords.elem.trigger( 'content-loaded' )
		this.updateFocusKeywords()
	}

	updateFocusKeywords() {
		const keyword = this.focusKeywords.getFocusKeyword().keyword

		if ( '' !== keyword ) {
			this.setVariable( 'focuskw', keyword )
			this.serpBg.val( keyword )
		}

		if ( ! this.focusKeywords.getFocusKeyword().isPrimary ) {
			this.seoFocusKeywordAssessments()
			return
		}

		this.shouldAssess = false
		this.updateDescriptionPreview()
		this.shouldAssess = true
		this.seoFocusKeywordAssessments()
		this.highlightKeywords()
		this.updatePreviewCallbacks( 'description', this.description )
		this.updatePreviewCallbacks( 'focus-keyword', keyword )

		const keywordLink = $( '.focus-keyword-link' )
		if ( keywordLink.length && '' !== keyword ) {
			keywordLink.attr(
				'href',
				keywordLink.attr( 'href' )
					.replace( '%focus_keyword%', keyword )
					.replace( '%post_type%', classicSEO.objectType )
					.replace( '%taxonomy%', classicSEO.objectType )
			)
		}
	}

	updateTitlePreview() {
		this.title = this.serpTitleField.val()

		const hasTitle = '' !== this.title
		this.title = this.swapVars( '' !== this.title ? this.title : this.serpTitle.data( 'format' ) )
		this.serpTitle.html( this.title )
		this.serpTitleField.attr( 'placeholder', hasTitle ? this.title : this.serpTitle.data( 'format' ) )
		this.socialFields.facebookTitleField.attr( 'placeholder', this.title )
		this.socialFields.twitterTitleField.attr( 'placeholder', this.title )

		this.seoTitleAssessments()
		this.highlightKeywords( this.serpTitle )
		this.updatePreviewCallbacks( 'title', this.title )
		this.serpTitle.trigger( 'cpseo-vars-replaced' )
	}

	updatePermalinkPreview() {
		const format = this.serpPermalink.data( 'format' ) || ''
		const slug = sanitizeSlug( this.serpPermalinkField.val() )

		this.permalink = '' !== slug ? format.replace( /%(postname|pagename)%/, slug ).trimRight( '/' ) + '/' : ''
		this.serpCanonical.attr( 'placeholder', this.permalink )
		this.serpPermalink.html( this.permalink )

		this.seoPermalinkAssessments()
		this.highlightKeywords( this.serpPermalink )
		this.updatePreviewCallbacks( 'permalink', this.permalink )
		this.serpPermalink.trigger( 'cpseo-vars-replaced' )
	}

	updateDescriptionPreview() {
		this.description = this.swapVars( this.getDescription() )
		this.serpDescription.html( this.description )
		this.serpDescriptionField.attr( 'placeholder', '' !== this.description ? this.description : this.serpDescription.data( 'format' ) )

		const socialDescription = this.getDescriptionTruncated( this.description, 300 )
		this.socialFields.facebookDescriptionField.attr( 'placeholder', socialDescription )
		this.socialFields.twitterDescriptionField.attr( 'placeholder', socialDescription )

		this.seoContentAssessments()
		this.highlightKeywords( this.serpDescription )
		this.updatePreviewCallbacks( 'description', this.description )
		this.serpDescription.trigger( 'cpseo-vars-replaced' )
	}

	/**
	 * Tell other scripts that a part of the preview changed.
	 *
	 * @param {string} type  The part of the preview.
	 * @param {string} value The new value.
	 */
	updatePreviewCallbacks( type, value ) {
		type = type || 'global'
		this.elemMetabox.trigger( 'cpseo-updating-preview-' + type )
		this.elemMetabox.trigger( 'cpseo-' + type + '-updated', value )
	}

	/**
	 * Highlight the focus keyword in one preview element, or in all of them.
	 *
	 * @param {jQuery} elem The preview element. Optional.
	 */
	highlightKeywords( elem ) {
		let keyword = this.focusKeywords.getFocusKeyword().keyword
		if ( false === keyword ) {
			return
		}

		if ( elem ) {
			if ( elem.hasClass( 'serp-url' ) ) {
				keyword = this.assessor.paper.get( 'keywordPermalink' )
			}

			elem.classicSEOUnhighlight()
			elem.classicSEOHighlight( keyword )
			return
		}

		this.serpTitle.classicSEOUnhighlight()
		this.serpTitle.classicSEOHighlight( keyword )
		this.serpPermalink.classicSEOUnhighlight()
		this.serpPermalink.classicSEOHighlight( this.assessor.paper.get( 'keywordPermalink' ) )
		this.serpDescription.classicSEOUnhighlight()
		this.serpDescription.classicSEOHighlight( keyword )
	}

	/**
	 * Replace the %variables% in a string with their values.
	 *
	 * @param {string} str    The string.
	 * @param {Object} varMap Variable values. Optional.
	 *
	 * @return {string} The string with the values.
	 */
	swapVars( str, varMap ) {
		str = str || ''
		if ( ! str ) {
			return ''
		}

		varMap = varMap || this.getMapObj()
		str = str.replace( ' %page%', '' ).replace( '%sep% %sep%', '%sep%' )

		return str.replace( /%(([a-z0-9_-]+)\(([^)]*)\)|[^\s]+)%/giu, ( match ) => {
			let name = match.toLowerCase().replace( /%+/g, '' )

			if ( [ 'title', 'post_title', 'term', 'author' ].includes( name ) ) {
				return this.isGutenbergAvailable ? varMap.title : this.elemTitle.val()
			}

			if ( [ 'description', 'tag_description', 'category_description', 'cat_description', 'author_description', 'user_description' ].includes( name ) ) {
				return $( '#description' ).val()
			}

			if ( [ 'fk', 'focuskeyword', 'focuskw' ].includes( name ) ) {
				return this.focusKeywords.getFocusKeyword().keyword
			}

			if ( name.includes( 'customfield(' ) ) {
				name = name.replace( 'customfield(', '' ).replace( ')', '' )
				return name in classicSEO.customFields ? classicSEO.customFields[ name ] : ''
			}

			if ( name.includes( 'customterm(' ) ) {
				name = name.replace( 'customterm(', '' ).replace( ')', '' )
				return name in classicSEO.customTerms ? classicSEO.customTerms[ name ] : ''
			}

			if ( name.includes( 'customterm_desc(' ) ) {
				name = name.replace( 'customterm_desc(', '' ).replace( ')', '' ) + '_desc'
				return name in classicSEO.customTerms ? classicSEO.customTerms[ name ] : ''
			}

			if ( name.includes( '(' ) ) {
				name = name.split( '(' )[ 0 ]
			}

			return name in varMap ? varMap[ name ] : name
		} ).trim()
	}

	/**
	 * Get the example values of the variables, by variable name.
	 *
	 * @return {Object} The variable map.
	 */
	getMapObj() {
		if ( null !== this.variableMap ) {
			return this.variableMap
		}

		this.variableMap = {}
		$.each( classicSEO.variables, ( key, variable ) => {
			key = key.toLowerCase().replace( /%+/g, '' ).split( '(' )[ 0 ]
			this.variableMap[ key ] = variable.example
		} )

		return this.variableMap
	}

	setVariable( name, value ) {
		if ( null !== this.variableMap ) {
			this.variableMap[ name ] = value
		} else if ( undefined !== classicSEO.variables[ name ] ) {
			classicSEO.variables[ name ].example = value
		}
	}

	getContent() {
		return this.assessor.paper.get( 'mainContent' )
	}

	/**
	 * Get the description for the SERP preview, in this order: the SEO
	 * description, the excerpt (posts only), the description format, or a
	 * description made from the content.
	 *
	 * @return {string} The description.
	 */
	getDescription() {
		this.assessor.refreshContent()

		const excerpt = this.getExcerpt()
		const description = classicSEOApp.applyFilters( 'cpseo_description', this.serpDescriptionField.val() )
		if ( '' !== description ) {
			return removeTags( description )
		}

		if ( ! isUndefined( excerpt ) && '' !== excerpt && 'post' === classicSEO.objectType ) {
			return removeTags( excerpt )
		}

		const format = this.serpDescription.data( 'format' )
		const generated = this.generateDescriptionFromContent( this.getContent() )
		this.setVariable( 'excerpt', generated )

		return isUndefined( format ) || '' === format ? generated : removeTags( format )
	}

	getExcerpt() {
		if ( this.isGutenbergAvailable ) {
			return ''
		}

		const excerpt = this.elemDescription.val()
		this.setVariable( 'excerpt', excerpt )
		this.setVariable( 'excerpt_only', excerpt )
		this.setVariable( 'wc_shortdesc', excerpt )

		return excerpt
	}

	/**
	 * Make a description from the first paragraph of the content. Prefer the
	 * first paragraph that has the focus keyword.
	 *
	 * @param {string} content The content.
	 *
	 * @return {string} The description.
	 */
	generateDescriptionFromContent( content ) {
		if ( '' === content ) {
			return ''
		}

		const keyword = this.focusKeywords.getFocusKeyword().keyword
		const paragraphs = filter( getParagraphs( content, true ), ( paragraph ) => '' !== $.trim( paragraph ) )

		if ( ! paragraphs.length ) {
			return ''
		}

		if ( '' !== keyword ) {
			const withKeyword = filter( paragraphs, ( paragraph ) => includes( paragraph.toLowerCase(), keyword ) )
			if ( withKeyword.length > 0 ) {
				return this.getDescriptionTruncated( withKeyword[ 0 ], 160 )
			}
		}

		return this.getDescriptionTruncated( paragraphs[ 0 ], 160 )
	}

	getDescriptionTruncated( text, length ) {
		return length ? this.truncate( text.replace( /\r?\n|\r/g, ' ' ), length ) : text.replace( /\r?\n|\r/g, ' ' )
	}

	truncate( text, length ) {
		return length < text.length ? text.substring( 0, length ) : text
	}
}

export default Metabox
