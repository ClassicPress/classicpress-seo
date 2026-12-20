/**
 * jQuery plugins that highlight a keyword in the SERP preview.
 *
 * Based on the jQuery highlight plugin by Bartek Szopka.
 */
import $ from 'jquery'

$.extend( {
	/**
	 * Wrap the first match of a regex in each text node of a node.
	 *
	 * @param {Node}   node      The DOM node.
	 * @param {RegExp} regex     The regex to find.
	 * @param {string} nodeName  The tag name of the wrapper.
	 * @param {string} className The class name of the wrapper.
	 *
	 * @return {number} 1 if the node was split, else 0.
	 */
	classicSEOHighlight( node, regex, nodeName, className ) {
		if ( 3 === node.nodeType ) {
			const match = node.data.match( regex )
			if ( match ) {
				const highlight = document.createElement( nodeName || 'span' )
				highlight.className = className || 'highlight'

				const wordNode = node.splitText( match.index )
				wordNode.splitText( match[ 0 ].length )

				const wordClone = wordNode.cloneNode( true )
				highlight.appendChild( wordClone )
				wordNode.parentNode.replaceChild( highlight, wordNode )

				return 1
			}
		} else if (
			1 === node.nodeType &&
			node.childNodes &&
			! /(script|style)/i.test( node.tagName ) &&
			( node.tagName !== nodeName.toUpperCase() || node.className !== className )
		) {
			for ( let i = 0; i < node.childNodes.length; i++ ) {
				i += $.classicSEOHighlight( node.childNodes[ i ], regex, nodeName, className )
			}
		}

		return 0
	},
} )

$.fn.classicSEOUnhighlight = function( options ) {
	const settings = {
		className: 'highlight',
		element: 'span',
	}
	$.extend( settings, options )

	return this.find( settings.element + '.' + settings.className ).each( function() {
		const parent = this.parentNode
		parent.replaceChild( this.firstChild, this )
		parent.normalize()
	} ).end()
}

$.fn.classicSEOHighlight = function( words, options ) {
	const settings = {
		className: 'highlight',
		element: 'span',
		caseSensitive: false,
		wordsOnly: false,
	}
	$.extend( settings, options )

	if ( undefined === words || '' === words ) {
		return this
	}

	if ( words.constructor === String ) {
		words = [ words ]
	}

	words = $.grep( words, ( word ) => '' !== word )
	words = $.map( words, ( word ) => word.replace( /[-[\]{}()*+?.,\\^$|#\s]/g, '\\$&' ) )
	if ( 0 === words.length ) {
		return this
	}

	const flag = settings.caseSensitive ? '' : 'i'
	let pattern = '(' + words.join( '|' ) + ')'
	if ( settings.wordsOnly ) {
		pattern = '\\b' + pattern + '\\b'
	}

	const regex = new RegExp( pattern, flag )

	return this.each( function() {
		$.classicSEOHighlight( this, regex, settings.element, settings.className )
	} )
}
