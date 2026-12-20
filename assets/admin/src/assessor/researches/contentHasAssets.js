/**
 * External dependencies
 */
import $ from 'jquery'

/**
 * Internal dependencies
 */
import Research from '../Research'

const videoRegex = /(http:\/\/|https:\/\/|)(player.|www.)?(vimeo\.com|youtu(be\.com|\.be|be\.googleapis\.com))\/(video\/|embed\/|watch\?v=|v\/)?([A-Za-z0-9._%-]*)(\&\S+)?/

/**
 * Test that the content has images and videos.
 */
class ContentHasAssets extends Research {
	constructor() {
		super()
		this.prefix = 'contentHasAssets'
	}

	run( paper ) {
		const thumbnail = $( '#cpseo_post_thumbnail' )
		const content = paper.get( 'content' )

		if ( '' === content ) {
			return thumbnail.length ? this.announce( 1, 1 ) : this.announce( 'empty', 0 )
		}

		let images = this.match( content, '<img(?:[^>]+)?>' )
			.concat( this.match( content, '\\[gallery( [^\\]]+?)?\\]' ) )
		if ( 0 !== thumbnail.length ) {
			images = images.concat( thumbnail )
		}

		const videos = this.match( content, '<iframe(?:[^>]+)?>' )
			.concat( this.match( content, '\\[video( [^\\]]+?)?\\]' ) )
			.concat( this.match( content, videoRegex ) )

		const score = Math.min( this.calculateScore( images, videos ), this.getScore( 'contentHasAssets' ) )

		return this.announce( score > 0, score )
	}

	/**
	 * Calculate the score from the number of images and videos.
	 *
	 * @param {Array} images The images.
	 * @param {Array} videos The videos.
	 *
	 * @return {number} The score, at most 6.
	 */
	calculateScore( images, videos ) {
		let score = 0

		if ( 1 === images.length ) {
			score += 1
		} else if ( 2 === images.length ) {
			score += 2
		} else if ( 3 === images.length ) {
			score += 4
		} else if ( images.length > 3 ) {
			score += 6
		}

		if ( 1 === videos.length ) {
			score += 1
		} else if ( videos.length > 1 ) {
			score += 2
		}

		return Math.min( 6, score )
	}

	/**
	 * Find all the matches of a pattern in a text.
	 *
	 * @param {string}        text    The text.
	 * @param {string|RegExp} pattern The pattern.
	 *
	 * @return {Array} The matches.
	 */
	match( text, pattern ) {
		const matches = text.match( new RegExp( pattern, 'ig' ) )

		return null === matches ? [] : matches
	}
}

export default ContentHasAssets
