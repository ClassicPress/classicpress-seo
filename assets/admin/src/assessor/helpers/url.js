/**
 * External dependencies
 */
import url from 'url'
import includes from 'lodash/includes'

const urlFromAnchorTagRegex = /href=(["'])([^"']+)\1/i

/**
 * Get the URL from the href attribute of an anchor tag.
 *
 * @param {string} anchorTag The anchor tag.
 *
 * @return {string} The URL, or an empty string.
 */
export function getFromAnchorTag( anchorTag ) {
	const match = urlFromAnchorTagRegex.exec( anchorTag )

	return null === match ? '' : match[ 2 ]
}

/**
 * Get the protocol of a URL.
 *
 * @param {string} link The URL.
 *
 * @return {string|null} The protocol.
 */
export function getProtocol( link ) {
	return url.parse( link ).protocol
}

/**
 * Check if a protocol is HTTP or HTTPS.
 *
 * @param {string} protocol The protocol.
 *
 * @return {boolean} True for HTTP and HTTPS.
 */
export function isHttpScheme( protocol ) {
	if ( ! protocol ) {
		return false
	}

	return 'http:' === protocol || 'https:' === protocol
}

/**
 * Check if a URL is only a fragment, for example "#top".
 *
 * @param {string} link The URL.
 *
 * @return {boolean} True for a fragment.
 */
export function isRelativeFragmentURL( link ) {
	return '#' === link[ 0 ]
}

/**
 * Check if a URL points to the site.
 *
 * @param {string} link The URL.
 * @param {string} host The host of the site.
 *
 * @return {boolean} True for an internal URL.
 */
export function isInternalLink( link, host ) {
	// A relative URL is internal.
	if ( ! includes( link, '//' ) && '/' === link[ 0 ] ) {
		return true
	}

	// A fragment is not a link to a page.
	if ( '#' === link[ 0 ] ) {
		return false
	}

	const parsedUrl = url.parse( link, false, true )

	return ! parsedUrl.host || includes( parsedUrl.host, host )
}

/**
 * Check if a URL must get a dofollow link, with the nofollow settings.
 *
 * @param {string} link The URL.
 *
 * @return {boolean} True for dofollow.
 */
export function isDofollowDomain( link ) {
	const host = url.parse( link, false, true ).host

	if ( classicSEO.noFollowDomains.length ) {
		let isDofollow = true
		classicSEO.noFollowDomains.forEach( ( domain ) => {
			if ( includes( host, domain ) ) {
				isDofollow = false
			}
		} )

		return isDofollow
	}

	if ( ! classicSEO.noFollowExcludeDomains.length ) {
		return false
	}

	let isDofollow = false
	classicSEO.noFollowExcludeDomains.forEach( ( domain ) => {
		if ( includes( host, domain ) ) {
			isDofollow = true
		}
	} )

	return isDofollow
}
