/**
 * External dependencies
 */
import forEach from 'lodash/forEach'

/**
 * Internal dependencies
 */
import Paper from './Paper'
import Researcher from './Researcher'
import isGutenbergAvailable from './helpers/isGutenbergAvailable'

/**
 * The assessor runs groups of researches for the metabox.
 */
class Assessor {
	/**
	 * @param {Object} options              The options.
	 * @param {jQuery} options.elemContent  The content textarea of the classic editor.
	 * @param {Object} options.researches   The researches to run in runAll().
	 */
	constructor( options ) {
		this.paper = new Paper()
		this.researcher = new Researcher( this.paper )
		this.researches = options.researches
		this.elemContent = options.elemContent
	}

	/**
	 * Set the SEO title and run the title researches.
	 *
	 * @param {string} title The SEO title.
	 *
	 * @return {Object} The results.
	 */
	assessTitle( title ) {
		this.paper.setTitle( title )

		return this.run( {
			keywordInTitle: true,
			titleHasPowerWords: true,
			titleHasNumber: true,
			titleSentiment: true,
			titleStartWithKeyword: true,
		} )
	}

	/**
	 * Set the permalink and run the permalink researches.
	 *
	 * @param {string} permalink The permalink.
	 *
	 * @return {Object} The results.
	 */
	assessPermalink( permalink ) {
		this.paper.setPermalink( permalink )

		return this.run( {
			keywordInPermalink: true,
			lengthPermalink: true,
		} )
	}

	/**
	 * Set the focus keyword and run the keyword researches.
	 *
	 * @param {Object}  focusKeyword           The focus keyword.
	 * @param {string}  focusKeyword.keyword   The keyword.
	 * @param {boolean} focusKeyword.isPrimary True for the primary keyword.
	 *
	 * @return {Object} The results.
	 */
	assessFocusKeyword( focusKeyword ) {
		this.paper.setKeyword( focusKeyword.keyword )

		if ( focusKeyword.isPrimary ) {
			return this.run( {
				keywordDensity: true,
				keywordIn10Content: true,
				keywordInContent: true,
				keywordInImageAlt: true,
				keywordInMetaDescription: true,
				keywordInPermalink: true,
				keywordInSubheadings: true,
				keywordInTitle: true,
				keywordNotUsed: true,
				titleStartWithKeyword: true,
			} )
		}

		return this.run( {
			keywordDensity: true,
			keywordInContent: true,
			keywordInSubheadings: true,
			lengthContent: true,
			contentHasAssets: true,
			linksHasExternals: true,
			linksHasInternal: true,
			linksNotAllExternals: true,
			calculateFleschReading: true,
		} )
	}

	/**
	 * Set the meta description and run the content researches.
	 *
	 * @param {string} description The meta description.
	 *
	 * @return {Object} The results.
	 */
	assessContent( description ) {
		this.paper.setDescription( description )

		return this.run( {
			contentHasShortParagraphs: true,
			contentHasTOC: true,
			calculateFleschReading: true,
			contentHasAssets: true,
			keywordDensity: true,
			keywordIn10Content: true,
			keywordInContent: true,
			keywordInImageAlt: true,
			keywordInMetaDescription: true,
			keywordInSubheadings: true,
			lengthContent: true,
			linksHasExternals: true,
			linksHasInternal: true,
			linksNotAllExternals: true,
		} )
	}

	/**
	 * Run all the researches.
	 *
	 * @return {Object} The results, by research ID.
	 */
	runAll() {
		const results = {}
		const researches = this.researches || this.researcher.getResearches()

		forEach( researches, ( research, name ) => {
			results[ name ] = this.researcher.run( name )
		} )

		return results
	}

	/**
	 * Run a group of researches.
	 *
	 * @param {Object} researches The research IDs as keys.
	 *
	 * @return {Object} The results of the researches that ran, by research ID.
	 */
	run( researches ) {
		const results = {}

		forEach( researches, ( value, name ) => {
			const result = this.researcher.run( name )
			if ( false !== result ) {
				results[ name ] = result
			}
		} )

		return results
	}

	/**
	 * Read the content from the editor and set it on the paper.
	 */
	refreshContent() {
		let content = ''

		if ( isGutenbergAvailable() ) {
			content = this.paper.get( 'mainContent' )
		} else if ( null !== this.elemContent && 0 !== this.elemContent.length ) {
			content = 'undefined' !== typeof tinymce && tinymce.activeEditor && 'content' === tinymce.activeEditor.id
				? tinymce.activeEditor.getContent()
				: this.elemContent.val()
		}

		this.paper.setContent( content )
	}
}

export default Assessor
