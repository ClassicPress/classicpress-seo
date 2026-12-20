/**
 * jQuery plugin that shows a length bar and a character count below a field.
 */
import $ from 'jquery'

const stripper = document.createElement( 'div' )

/**
 * Remove the HTML tags from a string.
 *
 * @param {string} text The text.
 *
 * @return {string} The text without tags.
 */
function stripTags( text ) {
	if ( text && 'string' === typeof text ) {
		text = text
			.replace( /<script[^>]*>([\S\s]*?)<\/script>/gim, '' )
			.replace( /<\/?\w(?:[^"'>]|"[^"]*"|'[^']*')*>/gim, '' )

		stripper.innerHTML = text
		text = stripper.textContent
		stripper.textContent = ''
	}

	return text
}

$.fn.lengthIndicator = function( options ) {
	const field = this

	options = $.extend( {}, {
		minLength: 0,
		maxLength: 1000,
		source: null,
	}, options )

	field.wrap( '<span class="length-indicator-wrapper"/>' )
	field.parent().append( '<span class="length-indicator"><span/></span><span class="length-count">0 / ' + options.maxLength + '</span>' )

	const indicator = field.parent().find( '.length-indicator' )
	const bar = indicator.find( '>span' )
	const counter = field.parent().find( '.length-count' )

	function update() {
		const length = stripTags( null === options.source ? field.val() : options.source.text() ).length

		indicator.removeClass( 'invalid short' )
		bar.css( 'left', Math.min( 100, Math.floor( ( length / options.maxLength ) * 100 ) ) + '%' )
		counter.text( length + ' / ' + options.maxLength )

		if ( ! ( options.minLength < length ) || ! ( length <= options.maxLength ) ) {
			indicator.addClass( 'invalid' )
		}
	}

	field.on( 'input', update )
	if ( null !== options.source ) {
		options.source.on( 'cpseo-vars-replaced', update )
	}

	update()
}
