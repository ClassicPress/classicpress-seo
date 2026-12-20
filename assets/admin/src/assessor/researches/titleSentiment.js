/**
 * External dependencies
 */
import Sentiment from 'sentiment'

/**
 * Internal dependencies
 */
import Research from '../Research'
import sentimentWords from '../config/sentimentWords'

/**
 * Test that the SEO title has a positive or a negative sentiment.
 */
class TitleSentiment extends Research {
	constructor() {
		super()
		this.prefix = 'titleSentiment'
	}

	run( paper ) {
		if ( '' === paper.getLower( 'title' ) ) {
			return this.announce( 'empty', 0 )
		}

		const sentiment = new Sentiment()
		const hasSentiment = 0 !== sentiment.analyze( paper.getLower( 'title' ), { extras: sentimentWords } ).score

		return this.announce( hasSentiment, hasSentiment ? this.getScore( 'titleSentiment' ) : 0 )
	}

	isApplicable() {
		return 'en' === classicSEO.locale
	}
}

export default TitleSentiment
