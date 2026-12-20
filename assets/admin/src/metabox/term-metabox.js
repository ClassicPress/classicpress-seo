/*global classicSEO, tinymce, tinyMCE*/
import $ from 'jquery'
import { debounce, pick } from 'lodash-es'
import Metabox from './metabox'

/**
 * The metabox on the term edit screen.
 */
class TermMetabox extends Metabox {
	initialize() {
		this.elemMetabox = $( '#cmb2-metabox-cpseo_metabox' )
		this.elemSlug = $( '#slug' )
		this.elemTitle = $( '#name' )
		this.elemDescription = $( '#cpseo_description' )
		this.elemContent = null

		// Terms have no content, so run only these tests.
		this.researches = {
			keywordInTitle: true,
			keywordInMetaDescription: true,
			keywordInPermalink: true,
			titleStartWithKeyword: true,
			keywordNotUsed: true,
		}
		this.researches = pick( this.researches, Object.keys( classicSEO.assessor.researchesTests ) )

		this.init()

		if ( ! this.analyzeOnPage ) {
			return
		}

		this.elemDescription.on( 'input change', debounce( () => {
			this.updateDescriptionPreview()
			this.socialFields.updateThumbnailPreview()
		}, 500 ) )

		$( window ).on( 'load', () => {
			if ( ! this.isGutenbergAvailable && 'undefined' !== typeof tinymce && tinymce.activeEditor ) {
				tinyMCE.editors.cpseo_description.on( 'keyup change', debounce( () => {
					this.updateDescriptionPreview()
					this.socialFields.updateThumbnailPreview()
				}, 500 ) )
			}
		} )
	}

	seoTitleAssessments() {
		this.seoAssessAll()
	}

	seoPermalinkAssessments() {
		this.seoAssessAll()
	}

	seoFocusKeywordAssessments() {
		this.seoAssessAll()
	}

	seoContentAssessments() {
		this.seoAssessAll()
	}

	getExcerpt() {
		if ( this.isGutenbergAvailable ) {
			return this.getMapObj().excerpt
		}

		const excerpt = 'undefined' !== typeof tinymce && tinymce.activeEditor && 'cpseo_description' === tinymce.activeEditor.id ? tinymce.activeEditor.getContent() : this.elemDescription.val()
		this.setVariable( 'excerpt', excerpt )
		this.setVariable( 'excerpt_only', excerpt )
		this.setVariable( 'wc_shortdesc', excerpt )

		return excerpt
	}
}

export default TermMetabox
