/**
 * Import and export: settings file, backups, and imports from other plugins.
 */
import $ from 'jquery'
import ajax from './helpers/ajax'

$( function() {
	const importExport = {
		init() {
			const self = this

			$( document.body ).on( 'click', '.cpseo-action', function( event ) {
				const action = $( this ).data( 'action' )

				if ( action in self ) {
					self[ action ]( event )
				}
			} )
			this.importConfirm()
		},

		importConfirm() {
			const fileInput = $( '#import-me' )

			fileInput.on( 'change', function() {
				fileInput.removeClass( 'invalid' )
			} )

			$( '#cpseo-import-form' ).on( 'submit', function( event ) {
				if ( ! fileInput.get( 0 ).files.length ) {
					fileInput.addClass( 'invalid' )
					event.preventDefault()
					return
				}

				if ( ! confirm( classicSEO.importConfirm ) ) {
					event.preventDefault()
				}
			} )
		},

		createBackup( event ) {
			const self = this
			const button = $( event.currentTarget )

			button.prop( 'disabled', true )

			self.ajax( 'create_backup' )
				.always( function() {
					button.prop( 'disabled', false )
				} )
				.done( function( response ) {
					if ( ! response.success ) {
						self.addNotice( response.error, 'error', $( '.wp-header-end' ), 2000 )
						return
					}

					const table = button.parent().find( 'tbody' )
					const clone = table.find( 'tr:first' ).clone()

					clone.removeClass( 'hidden' ).find( 'th' ).html( response.backup )
					clone.find( '[data-action]' ).attr( 'data-key', response.key )
					table.prepend( clone )
					$( '#cpseo-no-backup-message' ).addClass( 'hidden' )
					self.addNotice( response.message, 'success', $( '.wp-header-end' ), 2000 )
				} )
		},

		restoreBackup( event ) {
			if ( ! confirm( classicSEO.restoreConfirm ) ) {
				return
			}

			const self = this
			const button = $( event.currentTarget )

			button.prop( 'disabled', true )

			self.ajax( 'restore_backup', { key: button.attr( 'data-key' ) } )
				.always( function() {
					button.prop( 'disabled', false )
				} )
				.done( function( response ) {
					if ( response.success ) {
						self.addNotice( response.message, 'success', $( '.wp-header-end' ), 2000 )
					} else {
						self.addNotice( response.error, 'error', $( '.wp-header-end' ), 2000 )
					}
				} )
		},

		deleteBackup( event ) {
			if ( ! confirm( classicSEO.deleteBackupConfirm ) ) {
				return
			}

			const self = this
			const button = $( event.currentTarget )

			button.prop( 'disabled', true )

			self.ajax( 'delete_backup', { key: button.data( 'key' ) } )
				.always( function() {
					button.prop( 'disabled', false )
				} )
				.done( function( response ) {
					if ( ! response.success ) {
						self.addNotice( response.error, 'error', $( '.wp-header-end' ), 2000 )
						return
					}

					const table = button.closest( 'table' )
					button.closest( 'tr' ).fadeOut( function() {
						$( this ).remove()

						if ( 1 > table.find( 'tr' ).length ) {
							$( '#cpseo-no-backup-message' ).show()
						}
					} )
					self.addNotice( response.message, 'success', $( '.wp-header-end' ), 2000 )
				} )
		},

		importPlugin( event ) {
			if ( ! confirm( classicSEO.importConfirm ) ) {
				return
			}

			const self = this
			const button = $( event.currentTarget )

			button.prop( 'disabled', true )

			const actions = $.map( button.closest( 'tr' ).next( 'tr' ).find( 'input:checkbox:checked' ), function( input ) {
				return input.value
			} )

			if ( 1 > actions.length ) {
				self.addNotice( 'Select data to import.', 'error', $( '.wp-header-end' ), 2000 )
				return
			}

			if ( button.data( 'active' ) ) {
				actions.push( 'deactivate' )
			}

			const importTextarea = $(
				'<textarea id="import-progress-area" class="import-progress-area large-text" rows="16" style="margin: 20px 0;background: #eee;"></textarea>'
			)

			$( '#import-progress-area' ).remove()
			button.closest( '.list-table' ).after( importTextarea )
			self.addLog( 'Import started...', importTextarea )
			self.ajaxImport( button.data( 'slug' ), actions, importTextarea, null, function() {
				button.prop( 'disabled', false )
				setTimeout( function() {
					importTextarea.fadeOut( function() {
						importTextarea.remove()
					} )
				}, 3000 )
			} )
		},

		ajaxImport( slug, actions, logger, paged, callback ) {
			const self = this

			if ( 0 === actions.length ) {
				self.addLog( 'Import finished.', logger )
				callback()
				return
			}

			const action = actions.shift()
			const message = 'deactivate' === action ? 'Deactivating plugin' : 'Importing ' + action

			paged = paged || 1

			self.addLog( message, logger )
			self.ajax( 'import_plugin', {
				perform: action,
				pluginSlug: slug,
				paged,
			} )
				.done( function( result ) {
					let nextPage = 1
					if ( result && result.page && result.page < result.total_pages ) {
						nextPage = result.page + 1
						actions.unshift( action )
					}

					self.addLog( result.success ? result.message : result.error, logger )
					self.ajaxImport( slug, actions, logger, nextPage, callback )
				} )
				.fail( function( result ) {
					self.addLog( result.statusText, logger )
					self.ajaxImport( slug, actions, logger, null, callback )
				} )
		},

		addLog( msg, elem ) {
			const currentdate = new Date()
			const text =
				elem.val() +
				'[' +
				( 10 > currentdate.getHours() ? '0' : '' ) +
				currentdate.getHours() +
				':' +
				( 10 > currentdate.getMinutes() ? '0' : '' ) +
				currentdate.getMinutes() +
				':' +
				( 10 > currentdate.getSeconds() ? '0' : '' ) +
				currentdate.getSeconds() +
				'] ' +
				msg +
				'\n'

			elem.text( text ).scrollTop( elem[ 0 ].scrollHeight - elem.height() - 20 )
		},

		cleanPlugin( event ) {
			if ( ! confirm( classicSEO.cleanPluginConfirm ) ) {
				return
			}

			const self = this
			const button = $( event.currentTarget )

			button.prop( 'disabled', true )

			self.ajax( 'clean_plugin', { pluginSlug: button.data( 'slug' ) } )
				.always( function() {
					button.prop( 'disabled', false )
				} )
				.done( function( response ) {
					if ( response.success ) {
						button.closest( 'tr' ).fadeOut( function() {
							$( this ).remove()
						} )
					}
					self.addNotice(
						response.success ? response.message : response.error,
						response.success ? 'success' : 'error',
						$( '.wp-header-end' ),
						2000
					)
				} )
		},

		ajax,

		addNotice( msg, which, after, fadeout ) {
			which = which || 'error'
			fadeout = fadeout || false

			const notice = $( '<div class="notice notice-' + which + ' is-dismissible"><p>' + msg + '</p></div>' ).hide()
			$( '.notice' ).hide()
			after.after( notice )
			notice.slideDown()
			$( document ).trigger( 'wp-updates-notice-added' )
			if ( fadeout ) {
				setTimeout( function() {
					notice.fadeOut( function() {
						notice.remove()
					} )
				}, fadeout )
			}
		},
	}

	importExport.init()
} )
