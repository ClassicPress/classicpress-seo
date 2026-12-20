/**
 * External dependencies
 */
import deburr from 'lodash/deburr'

/**
 * Make a URL slug from a text.
 *
 * @param {string} text The text.
 *
 * @return {string} The slug.
 */
export default ( text ) => deburr( text ).replace( / /gi, '-' ).toLowerCase()
