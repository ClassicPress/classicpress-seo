/*global wp, classicSEO*/
import { debounce } from 'lodash-es'

/**
 * Send the block editor changes to the metabox.
 */
class GutenbergData {
	constructor( metabox ) {
		this.metabox = metabox
		this.getPostAttribute = this.getPostAttribute.bind( this )
		this.refresh = this.refresh.bind( this )
		this._data = this.collectGutenbergData( this.getPostAttribute )
		this.subscribeToGutenberg()
	}

	collectGutenbergData() {
		return {
			content: this.getPostAttribute( 'content' ),
			title: this.getPostAttribute( 'title' ),
			slug: this.getSlug(),
			excerpt: this.getPostAttribute( 'excerpt' ),
		}
	}

	getSlug() {
		// A new post has no slug yet.
		if ( 'auto-draft' === this.getPostAttribute( 'status' ) ) {
			return ''
		}

		let generatedSlug = this.getPostAttribute( 'generated_slug' )
		if ( 'auto-draft' === generatedSlug || 'en' !== classicSEO.locale ) {
			generatedSlug = ''
		}

		return this.getPostAttribute( 'slug' ) || generatedSlug
	}

	getPostAttribute( attribute ) {
		if ( ! this._coreEditorSelect ) {
			this._coreEditorSelect = wp.data.select( 'core/editor' )
		}

		return this._coreEditorSelect.getEditedPostAttribute( attribute )
	}

	subscribeToGutenberg() {
		this.subscriber = debounce( this.refresh, 500 )
		wp.data.subscribe( this.subscriber )
	}

	refresh() {
		const data = this.collectGutenbergData()
		this.handleEditorChange( data )
		this._data = data
	}

	/**
	 * Update the metabox for each changed value.
	 *
	 * @param {Object} data The new editor data.
	 */
	handleEditorChange( data ) {
		if ( this._data.title !== data.title ) {
			this.metabox.title = data.title
			this.metabox.setVariable( 'title', data.title )
			this.metabox.setVariable( 'term', data.title )
			this.metabox.setVariable( 'author', data.title )
			this.metabox.setVariable( 'name', data.title )
			this.metabox.updateTitlePreview()
		}

		if ( this._data.excerpt !== data.excerpt ) {
			this.metabox.setVariable( 'excerpt', data.excerpt )
			this.metabox.setVariable( 'excerpt_only', data.excerpt )
			this.metabox.setVariable( 'wc_shortdesc', data.excerpt )
			this.metabox.updateDescriptionPreview()
		}

		if ( this._data.slug !== data.slug ) {
			this.metabox.serpPermalinkField.val( data.slug ).trigger( 'input' )
		}

		if ( this._data.content !== data.content ) {
			this.metabox.assessor.paper.setContent( data.content )
			this.metabox.updateDescriptionPreview()
			this.metabox.socialFields.updateThumbnailPreview()
		}
	}
}

export default GutenbergData
