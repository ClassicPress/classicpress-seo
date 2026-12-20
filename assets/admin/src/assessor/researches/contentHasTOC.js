/**
 * Internal dependencies
 */
import Research from '../Research'

/**
 * Test that the site has a table of contents plugin.
 */
class ContentHasTOC extends Research {
	constructor() {
		super()
		this.prefix = 'contentHasTOC'
	}

	run( paper ) {
		if ( '' === paper.get( 'content' ) ) {
			return this.announce( 'empty', 0 )
		}

		const hasTOCPlugin = classicSEO.assessor.hasTOCPlugin

		return this.announce( hasTOCPlugin, hasTOCPlugin ? this.getScore( 'contentHasTOC' ) : 0 )
	}
}

export default ContentHasTOC
