/**
 * Change typographic quotes to plain quotes.
 *
 * @param {string} text The text.
 *
 * @return {string} The text with plain quotes.
 */
export default ( text ) => text
	.replace( /[‘’‛`]/g, '\'' )
	.replace( /[“”〝〞〟‟„]/g, '"' )
