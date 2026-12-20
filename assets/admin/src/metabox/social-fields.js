/*global classicSEO*/
import $ from 'jquery'

/**
 * The Facebook and Twitter fields and their preview.
 */
class SocialFields {
	constructor( metabox ) {
		this.metabox = metabox
		this.currentNetwork = 'facebook'
		this.useFacebook = true
		this.shouldUpdatePreview = false

		this.facebookTitleField = metabox.elemMetabox.find( '#cpseo_facebook_title' )
		this.facebookDescriptionField = metabox.elemMetabox.find( '#cpseo_facebook_description' )
		this.twitterTitleField = metabox.elemMetabox.find( '#cpseo_twitter_title' )
		this.twitterDescriptionField = metabox.elemMetabox.find( '#cpseo_twitter_description' )
		this.facebookImageField = metabox.elemMetabox.find( '#cpseo_facebook_image' )
		this.twitterImageField = metabox.elemMetabox.find( '#cpseo_twitter_image' )
		this.facebookImageStatus = metabox.elemMetabox.find( '#cpseo_facebook_image-status' )
		this.twitterImageStatus = metabox.elemMetabox.find( '#cpseo_twitter_image-status' )

		this.socialWrapper = metabox.elemMetabox.find( '.cpseo-social-preview' )
		this.socialPreview = this.socialWrapper.find( '.cpseo-social-preview-item' )
		this.socialTitle = this.socialWrapper.find( '.cpseo-social-preview-title' )
		this.socialDescription = this.socialWrapper.find( '.cpseo-social-preview-description' )

		this.events()
		this.shouldUpdatePreview = true
		this.updatePreview()
	}

	events() {
		this.facebookTitleField.on( 'input', () => {
			this.updateTitlePreview()
		} )

		this.facebookDescriptionField.on( 'input', () => {
			this.updateDescriptionPreview()
		} )

		this.facebookImageField.on( 'input', () => {
			this.updateThumbnailPreview()
		} )

		this.twitterTitleField.on( 'input', () => {
			this.updateTitlePreview()
		} )

		this.twitterDescriptionField.on( 'input', () => {
			this.updateDescriptionPreview()
		} )

		this.twitterImageField.on( 'input', () => {
			this.updateThumbnailPreview()
		} )

		const previewButton = $( '.cpseo-social-preview-button' )
		const previewArrow = previewButton.find( '>span' )
		previewButton.on( 'click', ( event ) => {
			event.preventDefault()
			previewArrow.toggleClass( 'dashicons-arrow-down dashicons-arrow-up' )
			this.updatePreview()
			this.socialWrapper.toggleClass( 'open' )
			this.socialPreview.slideToggle()
		} )

		const cardType = $( '#cpseo_twitter_card_type' )
		$( '.preview-network' ).on( 'click', ( event ) => {
			if ( $( event.target ).hasClass( 'tab-facebook' ) ) {
				previewButton.show()
			} else {
				cardType.trigger( 'change' )
			}

			this.updatePreview()
		} )

		cardType.on( 'change', () => {
			const type = cardType.val()
			if ( 'player' === type ) {
				$( '.cmb2-id-cpseo-twitter-image, .cmb2-id-cpseo-twitter-title, .cmb2-id-cpseo-twitter-description' ).show()
			}

			const noPreview = 'player' === type || 'app' === type
			previewButton.toggle( ! noPreview )
			$( '.cmb2-id-cpseo-twitter-use-facebook' ).toggle( ! noPreview )
			this.updatePreview()
		} ).trigger( 'change' )

		const useFacebook = $( '#cpseo_twitter_use_facebook2' )
		$( '#cpseo_twitter_use_facebook1, #cpseo_twitter_use_facebook2' ).on( 'input change', () => {
			this.useFacebook = useFacebook.is( ':checked' )
			this.updatePreview()
		} ).trigger( 'change' )

		$( '.cmb2-id-cpseo-facebook-enable-image-overlay, .cmb2-id-cpseo-facebook-image-overlay, .cmb2-id-cpseo-twitter-enable-image-overlay, .cmb2-id-cpseo-twitter-image-overlay' ).on( 'change', 'input', () => {
			this.updateThumbnailOverlay()
		} )

		$( document ).on( 'cmb_media_modal_select', ( event, selection, media ) => {
			if ( 'cpseo_facebook_image' === media.field || 'cpseo_twitter_image' === media.field ) {
				this.updateThumbnailPreview()
			}
		} )

		$( document ).on( 'cmb_init', ( event, cmb ) => {
			cmb.$metabox.on( 'click', '.cmb2-remove-file-button', () => {
				this.updateThumbnailPreview()
			} )
		} )
	}

	updatePreview() {
		if ( false === this.shouldUpdatePreview || ! $( '.preview-network.tab-active' ).length ) {
			return
		}

		this.currentNetwork = $( '.preview-network.tab-active' ).attr( 'href' ).replace( '#setting-panel-social-', '' )
		this.socialWrapper.removeClass()
		this.socialWrapper.addClass( 'cpseo-social-preview cpseo-social-preview-' + this.currentNetwork )
		if ( 'twitter' === this.currentNetwork ) {
			this.socialWrapper.addClass( $( '#cpseo_twitter_card_type' ).val() )
		}

		this.updateTitlePreview()
		this.updateDescriptionPreview()
		this.updateThumbnailPreview()
	}

	updateTitlePreview() {
		let title = this[ this.currentNetwork + 'TitleField' ].val() || this.metabox.title
		if ( 'twitter' === this.currentNetwork && this.useFacebook ) {
			title = this.facebookTitleField.val() || this.metabox.title
		}

		title = this.metabox.truncate( this.metabox.swapVars( title ), 90 )
		this.socialTitle.html( title )

		if ( 'facebook' === this.currentNetwork ) {
			this.hideDescription()
		}
	}

	updateDescriptionPreview() {
		// The old code reads this.description, which is never set here.
		let description = this[ this.currentNetwork + 'DescriptionField' ].val() || this.description
		if ( 'twitter' === this.currentNetwork && this.useFacebook ) {
			description = this.facebookDescriptionField.val() || this.metabox.description
		}

		description = this.metabox.truncate( this.metabox.swapVars( description ), 240 )
		this.socialDescription.html( description )
	}

	updateThumbnailPreview() {
		const thumbnail = $( '#cpseo_post_thumbnail' ).attr( 'src' )
		const content = this.metabox.getContent()
		const contentImage = /<img(?:[^>]+)?>/.test( content ) && $( content ).find( 'img:first' ).attr( 'src' )

		const facebookImage = this.facebookImageField.val() || thumbnail || contentImage || classicSEO.defautOgImage
		let twitterImage = this.twitterImageField.val() || thumbnail || contentImage || classicSEO.defautOgImage

		if ( 'twitter' === this.currentNetwork && this.useFacebook ) {
			twitterImage = facebookImage
		} else if ( this.twitterImageStatus.find( 'img.cmb-file-field-image' ).length ) {
			const twitterNotice = this.twitterImageStatus.siblings( '.notice' )
			const twitterImg = this.twitterImageStatus.find( 'img.cmb-file-field-image' )[ 0 ]

			twitterNotice.addClass( 'hidden' )
			$( twitterImg ).on( 'load', () => {
				if ( twitterImg.naturalWidth < 200 || twitterImg.naturalHeight < 200 ) {
					twitterNotice.removeClass( 'hidden' )
				}
			} )
		}

		const facebookNotice = this.facebookImageStatus.siblings( '.notice' )
		const facebookImg = this.facebookImageStatus.find( 'img.cmb-file-field-image' )

		facebookNotice.addClass( 'hidden' )
		if ( 'facebook' === this.currentNetwork && this.facebookImageField.val() && facebookImg.length ) {
			$( facebookImg[ 0 ] ).on( 'load', () => {
				if ( facebookImg[ 0 ].naturalWidth < 200 || facebookImg[ 0 ].naturalHeight < 200 ) {
					facebookNotice.removeClass( 'hidden' )
				}
			} )
		}

		const previewImage = $( '.cpseo-social-preview-image' )
		$( '.facebook-thumbnail', previewImage ).attr( 'src', facebookImage )
		$( '.twitter-thumbnail', previewImage ).attr( 'src', twitterImage )
		previewImage.toggleClass( 'no-facebook-image', ! facebookImage )
		previewImage.toggleClass( 'no-twitter-image', ! twitterImage )
		previewImage.parents( '.cpseo-social-preview-facebook' ).find( '.error-msg' ).toggleClass( 'show', ! facebookImage )
		previewImage.parents( '.cpseo-social-preview-twitter' ).find( '.error-msg' ).toggleClass( 'show', ! twitterImage )

		this.updateThumbnailOverlay()
	}

	updateThumbnailOverlay() {
		const overlayImage = $( '.cpseo-social-preview-image-overlay' )
		const enableOverlay = $( '[name="cpseo_' + this.currentNetwork + '_enable_image_overlay"]:checked' ).val()
		let overlay = $( '[name="cpseo_' + this.currentNetwork + '_image_overlay"]:checked' ).val()
		let hasImage = ! $( '.cpseo-social-preview-image' ).hasClass( 'no-' + this.currentNetwork + '-image' )

		if ( 'twitter' === this.currentNetwork && this.useFacebook ) {
			overlay = $( '[name="cpseo_facebook_image_overlay"]:checked' ).val()
			hasImage = false
		}

		const enableRow = $( '.cmb2-id-cpseo-' + this.currentNetwork + '-enable-image-overlay' )
		const isEnabled = 'on' === enableRow.find( 'input:checked' ).val()

		enableRow.toggle( hasImage )
		enableRow.find( '.notice-warning' ).toggle( isEnabled )

		if ( 'on' === enableOverlay ) {
			overlayImage.attr( 'src', classicSEO.overlayImages[ overlay ].url ).show()
			$( '.cmb2-id-cpseo-' + this.currentNetwork + '-image-overlay' ).toggle( hasImage )
		} else {
			overlayImage.hide()
		}
	}

	hideDescription() {
		this.socialDescription.removeClass( 'hidden' )
		if ( this.socialTitle.height() > 22 ) {
			this.socialDescription.addClass( 'hidden' )
		}
	}
}

export default SocialFields
