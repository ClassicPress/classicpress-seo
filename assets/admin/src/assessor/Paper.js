/**
 * External dependencies
 */
import has from 'lodash/has'
import includes from 'lodash/includes'

/**
 * Internal dependencies
 */
import slugify from './helpers/slugify'
import getWords from './helpers/getWords'
import pluralize from './helpers/pluralize'
import normalizeQuotes from './helpers/normalizeQuotes'
import removeDiacritics from './helpers/removeDiacritics'
import removePunctuation from './helpers/removePunctuation'
import keywordCombinations from './helpers/keywordCombinations'

/**
 * The paper holds the post data that the researches test.
 */
class Paper {
	constructor() {
		this.title = ''
		this.content = ''
		this.mainContent = ''
		this.keyword = ''
		this.permalink = ''
		this.description = ''
		this.thumbnailAlt = ''
		this.contentWords = null
		this.keywordPlurals = false
		this.keywordPermalink = false
		this.keywordCombinations = false
	}

	/**
	 * Get a property.
	 *
	 * @param {string} key The property name.
	 *
	 * @return {*} The value, or an empty string.
	 */
	get( key ) {
		return has( this, key ) ? this[ key ] : ''
	}

	/**
	 * Get the lower case form of a property.
	 *
	 * @param {string} key The property name.
	 *
	 * @return {string} The lower case value.
	 */
	getLower( key ) {
		return this.get( key + 'Lower' )
	}

	/**
	 * @param {string} title The SEO title.
	 */
	setTitle( title ) {
		title = classicSEOApp.applyFilters( 'cpseo_title', title )
		title = removeDiacritics( normalizeQuotes( title ) )

		this.title = title
		this.titleLower = title.toLowerCase()
	}

	/**
	 * @param {string} permalink The permalink.
	 */
	setPermalink( permalink ) {
		this.permalink = permalink
		this.permalinkLower = permalink.toLowerCase()
	}

	/**
	 * @param {string} description The meta description.
	 */
	setDescription( description ) {
		description = removeDiacritics( normalizeQuotes( description ) )

		this.description = description
		this.descriptionLower = description.toLowerCase()
	}

	/**
	 * Set the focus keyword, and make its permalink form and plural forms.
	 *
	 * @param {string} keyword The focus keyword.
	 */
	setKeyword( keyword ) {
		keyword = removeDiacritics( keyword )

		this.keyword = keyword
		this.keywordLower = keyword.toLowerCase()
		this.keywordPlurals = false
		this.keywordPermalink = false
		this.keywordCombinations = false

		if ( '' === keyword ) {
			return
		}

		this.keywordPermalink = slugify( removePunctuation(
			this.keywordLower
				.split( '.' ).join( '' )
				.replace( '\'', '' )
				.replace( /[-_]/gi, '-' )
		) )

		// Post slugs can have the stop words removed. Remove them from the keyword slug too.
		if ( undefined !== classicSEO.stopwords && 'post' === classicSEO.objectType ) {
			this.keywordPermalink = this.keywordPermalink
				.split( '-' )
				.filter( ( word ) => ! includes( classicSEO.stopwords, word ) )
				.join( '-' )
		}

		this.keywordPlurals = new Map()
		getWords( this.keywordLower ).forEach( ( word ) => {
			this.keywordPlurals.set( word, pluralize.get( word ) )
		} )

		this.keywordCombinations = keywordCombinations( this.keywordPlurals )
		this.keywordCombinations.push( this.keywordLower )
	}

	/**
	 * Set the post content.
	 *
	 * @param {string} content The post content.
	 */
	setContent( content ) {
		content = normalizeQuotes(
			content
				.replace( /<script[^>]*>.*?<\/script>/gi, '' )
				.replace( /<style[^>]*>.*?<\/style>/gi, '' )
				.replace( /&\S+?;/g, '&' )
		)
		this.mainContent = content

		content = classicSEOApp.applyFilters( 'cpseo_content', content )
		content = removeDiacritics( content )

		this.content = content.replace( /<!--[\s\S]*?(?:-->)/g, '' )
		this.contentLower = content.toLowerCase()
		this.contentWords = null
	}

	/**
	 * Get the words of the content. The result is cached.
	 *
	 * @return {Array|boolean} The words, or false if there are none.
	 */
	getContentWords() {
		if ( null === this.contentWords || false === this.contentWords ) {
			this.contentWords = getWords( this.getLower( 'content' ) )
		}

		return this.contentWords
	}

	/**
	 * @param {string} alt The alt text of the featured image.
	 */
	setThumbnailAlt( alt ) {
		alt = removeDiacritics( alt )

		this.thumbnailAlt = alt
		if ( undefined !== alt ) {
			this.thumbnailAltLower = alt.toLowerCase()
		}
	}
}

export default Paper
