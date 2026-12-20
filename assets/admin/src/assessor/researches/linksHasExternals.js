/**
 * Internal dependencies
 */
import Research from '../Research'
import getLinkStats from '../helpers/getLinkStats'

/**
 * Test that the content has external links.
 */
class LinksHasExternals extends Research {
	constructor() {
		super()
		this.prefix = 'linksHasExternals'
	}

	run( paper ) {
		const linkStats = getLinkStats( paper )
		if ( null === linkStats.anchors ) {
			return this.announce( 'empty', 0 )
		}

		const hasLinks = linkStats.externalTotal > 0

		return this.announce( hasLinks, hasLinks ? this.getScore( 'linksHasExternals' ) : 0, [ linkStats.externalTotal ] )
	}
}

export default LinksHasExternals
