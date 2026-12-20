import { deburr } from 'lodash-es'

/**
 * Make a slug from a string: remove the accents, change spaces to dashes,
 * and change the case to lowercase.
 *
 * @param {string} slug The string.
 *
 * @return {string} The slug.
 */
export default function( slug ) {
	slug = deburr( slug )

	return slug.replace( / /gi, '-' ).toLowerCase()
}
