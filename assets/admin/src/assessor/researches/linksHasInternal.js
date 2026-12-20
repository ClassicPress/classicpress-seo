/**
 * Internal dependencies
 */
import Research from '../Research'
import getLinkStats from '../helpers/getLinkStats'

/**
 * Test that the content has internal links.
 */
class LinksHasInternal extends Research {
	constructor() {
		super()
		this.prefix = 'linksHasInternal'
	}

	run( paper ) {
		const linkStats = getLinkStats( paper )
		if ( null === linkStats.anchors ) {
			return this.announce( 'empty', 0 )
		}

		const hasLinks = linkStats.internalTotal > 0

		return this.announce( hasLinks, hasLinks ? this.getScore( 'linksHasInternal' ) : 0, [ linkStats.internalTotal ] )
	}
}

export default LinksHasInternal
