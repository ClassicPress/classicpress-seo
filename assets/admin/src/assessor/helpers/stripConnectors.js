/**
 * Change double hyphens and em dashes to spaces.
 *
 * @param {string} text The text.
 *
 * @return {string} The text without connectors.
 */
export default ( text ) => text.replace( /--|\u2014/g, ' ' )
