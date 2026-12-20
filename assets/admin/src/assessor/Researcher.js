/**
 * External dependencies
 */
import has from 'lodash/has'
import pick from 'lodash/pick'
import isEmpty from 'lodash/isEmpty'
import isUndefined from 'lodash/isUndefined'

/**
 * Internal dependencies
 */
import ContentHasShortParagraphs from './researches/contentHasShortParagraphs'
import ContentHasTOC from './researches/contentHasTOC'
import CalculateFleschReading from './researches/calculateFleschReading'
import ContentHasAssets from './researches/contentHasAssets'
import KeywordDensity from './researches/keywordDensity'
import KeywordIn10Content from './researches/keywordIn10Content'
import KeywordInContent from './researches/keywordInContent'
import KeywordInImageAlt from './researches/keywordInImageAlt'
import KeywordInMetaDescription from './researches/keywordInMetaDescription'
import KeywordInPermalink from './researches/keywordInPermalink'
import KeywordInSubheadings from './researches/keywordInSubheadings'
import KeywordInTitle from './researches/keywordInTitle'
import KeywordNotUsed from './researches/keywordNotUsed'
import LengthContent from './researches/lengthContent'
import LengthPermalink from './researches/lengthPermalink'
import LinksHasExternals from './researches/linksHasExternals'
import LinksHasInternal from './researches/linksHasInternal'
import LinksNotAllExternals from './researches/linksNotAllExternals'
import TitleHasPowerWords from './researches/titleHasPowerWords'
import TitleHasNumber from './researches/titleHasNumber'
import TitleSentiment from './researches/titleSentiment'
import TitleStartWithKeyword from './researches/titleStartWithKeyword'

/**
 * The researcher runs the researches on a paper.
 */
class Researcher {
	/**
	 * @param {Paper} paper The paper to test.
	 */
	constructor( paper ) {
		this.setPaper( paper )

		this.researches = {
			contentHasShortParagraphs: new ContentHasShortParagraphs(),
			contentHasTOC: new ContentHasTOC(),
			calculateFleschReading: new CalculateFleschReading(),
			contentHasAssets: new ContentHasAssets(),
			keywordDensity: new KeywordDensity(),
			keywordIn10Content: new KeywordIn10Content(),
			keywordInContent: new KeywordInContent(),
			keywordInImageAlt: new KeywordInImageAlt(),
			keywordInMetaDescription: new KeywordInMetaDescription(),
			keywordInPermalink: new KeywordInPermalink(),
			keywordInSubheadings: new KeywordInSubheadings(),
			keywordInTitle: new KeywordInTitle(),
			keywordNotUsed: new KeywordNotUsed(),
			lengthContent: new LengthContent(),
			lengthPermalink: new LengthPermalink(),
			linksHasExternals: new LinksHasExternals(),
			linksHasInternal: new LinksHasInternal(),
			linksNotAllExternals: new LinksNotAllExternals(),
			titleHasPowerWords: new TitleHasPowerWords(),
			titleHasNumber: new TitleHasNumber(),
			titleSentiment: new TitleSentiment(),
			titleStartWithKeyword: new TitleStartWithKeyword(),
		}

		// Keep only the researches that the settings enable.
		this.researches = pick( this.researches, Object.keys( classicSEO.assessor.researchesTests ) )
	}

	/**
	 * @param {Paper} paper The paper to test.
	 */
	setPaper( paper ) {
		this.paper = paper
	}

	/**
	 * @return {Object} The researches, by ID.
	 */
	getResearches() {
		return this.researches
	}

	/**
	 * @param {string} name The research ID.
	 *
	 * @return {boolean} True if the research is enabled.
	 */
	hasResearch( name ) {
		return has( this.getResearches(), name )
	}

	/**
	 * @param {string} name The research ID.
	 *
	 * @return {Research|boolean} The research, or false.
	 */
	get( name ) {
		if ( isUndefined( name ) || isEmpty( name ) || ! this.hasResearch( name ) ) {
			return false
		}

		return this.getResearches()[ name ]
	}

	/**
	 * Run a research on the paper.
	 *
	 * @param {string} name The research ID.
	 *
	 * @return {Object|boolean} The result, or false if the research does not run.
	 */
	run( name ) {
		const research = this.get( name )
		if ( false === research || false === research.isApplicable() ) {
			return false
		}

		return research.run( this.paper, this )
	}
}

export default Researcher
