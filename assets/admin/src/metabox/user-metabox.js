/*global classicSEO*/
import $ from 'jquery'
import { pick } from 'lodash-es'
import Metabox from './metabox'

/**
 * The metabox on the user profile screen.
 */
class UserMetabox extends Metabox {
	initialize() {
		this.elemMetabox = $( '#cmb2-metabox-cpseo_metabox' )
		this.elemSlug = $( '#cpseo_permalink' )
		this.elemTitle = $( '#display_name' )
		this.elemDescription = $( '#description' )
		this.elemContent = null

		// Users have no content, so run only these tests.
		this.researches = {
			keywordInTitle: true,
			keywordInMetaDescription: true,
			keywordInPermalink: true,
			titleStartWithKeyword: true,
			keywordNotUsed: true,
		}
		this.researches = pick( this.researches, Object.keys( classicSEO.assessor.researchesTests ) )

		this.init()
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
}

export default UserMetabox
