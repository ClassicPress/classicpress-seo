/**
 * External dependencies
 */
import includes from 'lodash/includes'

/**
 * Internal dependencies
 */
import {
	getFromAnchorTag,
	getProtocol,
	isHttpScheme,
	isInternalLink,
	isRelativeFragmentURL,
	isDofollowDomain,
} from './url'

/**
 * Get the type of a link.
 *
 * @param {string} anchorTag The anchor tag.
 * @param {string} host      The host of the site.
 *
 * @return {string} "internal", "external" or "other".
 */
export function getLinkType( anchorTag, host ) {
	const link = getFromAnchorTag( anchorTag )
	const protocol = getProtocol( link )

	if ( ( protocol && ! isHttpScheme( protocol ) ) || isRelativeFragmentURL( link ) ) {
		return 'other'
	}

	return isInternalLink( link, host ) ? 'internal' : 'external'
}

/**
 * Check if a link is nofollow.
 *
 * @param {string} anchorTag The anchor tag.
 * @param {string} linkType  The link type.
 *
 * @return {string} "Dofollow" or "Nofollow".
 */
export function checkNofollow( anchorTag, linkType ) {
	anchorTag = anchorTag.toLowerCase()

	// The plugin adds nofollow to the external links without a rel attribute.
	if ( 'internal' !== linkType && classicSEO.noFollowExternalLinks && ! includes( anchorTag, 'rel=' ) ) {
		return isDofollowDomain( getFromAnchorTag( anchorTag ) ) ? 'Dofollow' : 'Nofollow'
	}

	if ( includes( anchorTag, '<a' ) && includes( anchorTag, 'rel=' ) && includes( anchorTag, 'nofollow' ) ) {
		return 'Nofollow'
	}

	return 'Dofollow'
}

/**
 * Count the links in the content of a paper.
 *
 * @param {Paper} paper The paper.
 *
 * @return {Object} The link counts.
 */
export default ( paper ) => {
	const anchors = paper.get( 'content' ).match( /<a(?:[^>]+)?>/gi )
	const stats = {
		total: null === anchors ? 0 : anchors.length,
		internalTotal: 0,
		internalDofollow: 0,
		internalNofollow: 0,
		externalTotal: 0,
		externalDofollow: 0,
		externalNofollow: 0,
		otherTotal: 0,
		otherDofollow: 0,
		otherNofollow: 0,
		anchors,
	}

	if ( null !== anchors ) {
		anchors.forEach( ( anchorTag ) => {
			const linkType = getLinkType( anchorTag, classicSEO.parentDomain )
			const linkFollow = checkNofollow( anchorTag, linkType )

			stats[ linkType + 'Total' ]++
			stats[ linkType + linkFollow ]++
		} )
	}

	return stats
}
