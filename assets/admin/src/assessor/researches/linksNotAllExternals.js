/**
 * Internal dependencies
 */
import Research from '../Research'
import getLinkStats from '../helpers/getLinkStats'

/**
 * Test that the content has dofollow external links.
 */
class LinksNotAllExternals extends Research {
	constructor() {
		super()
		this.prefix = 'linksNotAllExternals'
	}

	run( paper ) {
		const linkStats = getLinkStats( paper )
		const hasDofollow = linkStats.externalDofollow > 0

		if ( null === linkStats.anchors ) {
			return this.announce( 'empty', 0 )
		}

		return this.announce( hasDofollow, hasDofollow ? this.getScore( 'linksNotAllExternals' ) : 0, [ linkStats.externalTotal ] )
	}
}

export default LinksNotAllExternals
