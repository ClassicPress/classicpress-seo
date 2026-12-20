/**
 * Dashboard: deactivate conflicting plugins, toggle modules, debug report.
 *
 * The script runs when it loads, not on document ready. PHP loads it in
 * the footer.
 */
import $ from 'jquery'

function deactivatePlugins() {
	$( '.dashboard-deactivate-plugin' ).on( 'click', function( event ) {
		event.preventDefault()

		const $this = $( this )

		$.ajax( {
			url: window.ajaxurl,
			type: 'POST',
			data: {
				action: 'cpseo_deactivate_plugins',
				security: classicSEO.security,
				plugin: 'all',
			},
		} ).always( function( data ) {
			if ( '1' === data ) {
				$this.parents( '.cpseo-notice' ).remove()
			}
		} )
		return false
	} )
}

function reloadMenu() {
	$.ajax( {
		url: window.location.pathname + window.location.search,
		method: 'GET',
	} ).done( function( responseMenu ) {
		if ( ! responseMenu ) {
			return
		}

		const incoming = $( responseMenu ).find( '#toplevel_page_cpseo' )
		const current = $( '#toplevel_page_cpseo > .wp-submenu' )
		if ( incoming.length && incoming.find( '> .wp-submenu > li' ).length !== current.children( 'li' ).length ) {
			current.fadeOut( 80, function() {
				current.html( incoming.find( '> .wp-submenu' ).hide().children() ).fadeIn( 80 )
			} )
		}
	} )
}

function updateModules() {
	$( '.cpseo-modules' ).on( 'change', function() {
		const button = $( this )
		const box = button.closest( '.cpseo-box' )
		const isChecked = button.is( ':checked' )
		const value = button.val()

		box.addClass( 'saving' )
		$.ajax( {
			url: classicSEO.api.root + 'cpseo/v1/saveModule',
			method: 'POST',
			beforeSend( xhr ) {
				xhr.setRequestHeader( 'X-WP-Nonce', classicSEO.api.nonce )
			},
			data: {
				module: value,
				state: isChecked ? 'on' : 'off',
			},
		} ).done( function( response ) {
			if ( ! response ) {
				window.alert( 'Something went wrong! Please try again.' )
				return
			}

			box.removeClass( 'saving' )
			box.toggleClass( 'active', isChecked )
			reloadMenu()
		} )
	} )
}

function initializeClipBoard() {
	if ( 'undefined' === typeof ClipboardJS ) {
		return
	}

	$( '.get-debug-report' ).on( 'click', function() {
		$( '#debug-report' ).slideDown()
		$( '#debug-report textarea' ).focus().select()
		$( this ).parent().fadeOut()
		return false
	} )
	new ClipboardJS( '#copy-for-support' )
}

deactivatePlugins()
updateModules()
initializeClipBoard()
