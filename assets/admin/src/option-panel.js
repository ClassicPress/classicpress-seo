/**
 * Options panel: settings search, title preview, address format, misc.
 *
 * Needs the globals classicSEOAdmin (common.js) and _ (underscore).
 */
import $ from 'jquery'

$( function() {
	window.classicSEOOptions = {
		init() {
			this.misc()
			this.preview()
			classicSEOAdmin.variableInserter()
			this.searchEngine.init()
			this.addressFormat()
		},

		searchEngine: {
			init() {
				this.form = $( '.cpseo-search-options' )
				this.wrap = this.form.closest( '.cpseo-wrap-settings' )
				this.input = this.form.find( 'input' )
				this.select = this.form.find( 'select' )
				this.tabs = this.wrap.find( '.cpseo-tabs' )
				this.panels = this.wrap.find( '.cpseo-tab' )
				this.indexes = {}

				this.buildIndex()
				this.events()
			},

			events() {
				const self = this
				let isCurrentPage = true
				const tabWrapper = self.tabs.find( '>.cpseo-tabs-navigation' )
				const dropdown = $( '<div class="cpseo-search-dropdown"></div>' )

				self.tabs.find( '>.cpseo-tabs-content' ).prepend( '<div class="cpseo-setting-search-empty hidden">No results found.</div>' )
				self.form.append( dropdown )
				self.select.val( classicSEO.optionPage )
				dropdown.hide().empty()

				const searchOptions = _.debounce( function( query ) {
					self.wrap.addClass( 'searching' )
					self.panels.show()
					self.searchOptions( query, self.wrap )
				}, 300 )

				const searchIndexes = _.debounce( function( query ) {
					self.wrap.addClass( 'searching' )
					self.searchIndexes( query, dropdown )
				}, 300 )

				self.form.on( 'click', '.clear-search', function( event ) {
					event.preventDefault()
					self.input.val( '' )
					self.clearSearch( tabWrapper )
				} )

				self.select.on( 'change', function() {
					isCurrentPage = self.select.val() === classicSEO.optionPage
					dropdown.hide().empty()

					if ( ! isCurrentPage ) {
						self.clearSearch( tabWrapper )
						dropdown.append( self.indexes[ self.select.val() ] )
					}

					self.input.trigger( 'input' )
				} )

				self.input.on( 'input', function() {
					if ( '' === self.input.val() ) {
						self.clearSearch( tabWrapper, ! isCurrentPage && dropdown )
						return false
					}

					if ( isCurrentPage ) {
						searchOptions( self.input.val().toLowerCase() )
					} else {
						searchIndexes( self.input.val().toLowerCase() )
					}
				} )

				dropdown.on( 'click', '.cmb-row', function() {
					const row = $( this )
					window.location = location.pathname + '?page=cpseo-options-' + self.select.val() + '#' + row.closest( '.dropdown-tab' ).attr( 'id' )
				} )

				// Hide the dropdown on a click outside of it.
				const nots = $( '.cpseo-search-options, .cpseo-search-options *, .cpseo-search-dropdown, .cpseo-search-dropdown *' )
				$( 'body' ).on( 'click', function( event ) {
					if ( ! $( event.target ).is( nots ) ) {
						dropdown.hide()
					}
				} )
			},

			searchIndexes( query, dropdown ) {
				if ( 1 > query.trim().length ) {
					return
				}

				const rows = dropdown.find( '.cmb-row' )
				let found = 0

				rows.hide().each( function() {
					const row = $( this )
					if ( row.text().trim().toLowerCase().includes( query ) ) {
						row.show()
						++found
					}
				} )
				dropdown.show()
				dropdown.toggleClass( 'empty', 0 === found )
			},

			searchOptions( query, wrap ) {
				if ( 1 > query.trim().length ) {
					return
				}

				$( '.cmb-row' ).hide().each( function() {
					const row = $( this )
					if ( row.hasClass( 'cmb-type-title' ) ) {
						row.hide()
					} else if ( row.text().trim().toLowerCase().includes( query ) ) {
						row.show()
					}
				} )

				const visibleRows = $( '.cmb-row:visible' )
				if ( 0 === visibleRows.length ) {
					wrap.addClass( 'search-no-results' )
					return
				}

				wrap.removeClass( 'search-no-results' )
				visibleRows.each( function() {
					$( this ).find( 'input, select' ).each( function() {
						$( 'span[data-field="' + $( this ).attr( 'name' ) + '"]' ).each( function() {
							classicSEOAdmin.loopDependencies( $( this ).closest( '.cpseo-cmb-dependency' ) )
						} )
					} )
				} )
			},

			clearSearch( navigation, dropdown ) {
				dropdown = dropdown || false

				this.wrap.removeClass( 'searching search-no-results' )
				$( '>a.active', navigation ).trigger( 'click' )

				if ( dropdown ) {
					dropdown.hide()
				} else {
					$( '.cmb-row' ).show()
					$( '.cpseo-cmb-dependency', '.cmb-form, .cpseo-metabox-wrap' ).each( function() {
						classicSEOAdmin.loopDependencies( $( this ) )
					} )
				}
			},

			buildIndex() {
				const indexVersion = localStorage.getItem( 'cpseo-option-search-index' )
				const indexPremium = localStorage.getItem( 'cpseo-option-search-premium' )

				// Upstream bug: the next line overwrites this value. The
				// expression stays, so that the code does the same thing.
				let force = undefined === indexVersion || classicSEO
				force = undefined === indexPremium || indexPremium !== classicSEO.hasPremium

				;[ 'general', 'titles', 'sitemap' ].forEach( function( id ) {
					this.getIndex( id, force )
				}, this )

				if ( force ) {
					localStorage.setItem( 'cpseo-option-search-index', classicSEO.version )
					localStorage.setItem( 'cpseo-option-search-premium', classicSEO.hasPremium )
				}
			},

			getIndex( id, force ) {
				const self = this

				if ( ! force ) {
					self.indexes[ id ] = $( localStorage.getItem( 'cpseo-option-' + id + '-index' ) )
					return
				}

				$( '<div/>' ).load( classicSEO.adminurl + '?page=cpseo-options-' + id, function( response, status ) {
					if ( 'error' === status ) {
						return
					}

					let tabs = $( response ).find( '.cpseo-tabs-content' )
					tabs.find( '.cpseo-tab' ).removeClass().addClass( 'dropdown-tab' )

					tabs.find( '.cmb-row' ).each( function() {
						const row = $( this )

						if ( row.hasClass( 'cmb-type-title' ) || row.hasClass( 'cmb-type-notice' ) ) {
							row.remove()
						}

						row.find( '.cmb-td' ).children( ':not(.cmb2-metabox-description)' ).remove()
						row.find( 'label,.cmb2-metabox-description' ).unwrap()
						row.removeAttr( 'data-fieldtype' )
					} )

					tabs = tabs.html().replace( /(\r\n\t|\n|\r\t)/gm, '' )

					self.indexes[ id ] = $( tabs )
					localStorage.setItem( 'cpseo-option-' + id + '-index', tabs )
				} )
			},
		},

		addressFormat() {
			const body = $( 'body' )
			const fields = $( 'input[type=text], textarea', '.cpseo-address-format' )

			if ( ! fields.length ) {
				return
			}

			fields.attr( 'autocomplete', 'off' )
			fields.wrap( '<div class="cpseo-variables-wrap"/>' )

			const addressWrap = fields.parent( '.cpseo-variables-wrap' )
			addressWrap.append(
				'<a href="#" class="cpseo-variables-button button button-secondary button-address"><span class="dashicons dashicons-arrow-down-alt2"></span></a>'
			)

			// Add the dropdown.
			const list = $( '<ul/>' )
			const dropdown = $( '<div class="cpseo-variables-dropdown"></div>' )
			const variables = {
				'{address} {locality}, {region} {postalcode}': '(New York, NY 12345)',
				'{address} {postalcode}, {locality} {region}': '(New York 12345, NY)',
				'{address} {locality} {postalcode}': '(New York NY 12345)',
				'{postalcode} {region} {locality} {address}': '(12345 NY New York)',
				'{address} {locality}': '(New York NY)',
			}

			$.each( variables, function( key, value ) {
				list.append( '<li data-var="' + value + '"><strong>' + key + '</strong></li>' )
			} )

			dropdown.append( list )

			// Upstream bug: the selector has no dot, so it matches nothing.
			// The button click below moves the dropdown into place.
			$( 'cpseo-variables-wrap:eq(0)' ).append( dropdown )

			// Hide the dropdown on a click outside of it.
			const nots = $( '.cpseo-variables-button, .cpseo-variables-button *, .cpseo-variables-dropdown, .cpseo-variables-dropdown *' )
			$( body ).on( 'click', function( event ) {
				if ( ! $( event.target ).is( nots ) ) {
					dropdown.hide()
				}
			} )

			// Open the dropdown.
			const input = dropdown.find( 'input' )
			const lis = dropdown.find( 'li' )
			$( addressWrap ).on( 'click', '.cpseo-variables-button', function( event ) {
				event.preventDefault()
				$( this ).after( dropdown )
				lis.show()
				dropdown.show()
				input.val( '' ).focus()
			} )

			// Insert the format.
			dropdown.on( 'click', 'li', function( event ) {
				event.preventDefault()
				const $this = $( this )
				const holder = $this.closest( '.cpseo-variables-wrap' ).find( 'textarea' )

				holder.val( $this.find( 'strong' ).text() )
			} )
		},

		misc() {
			if ( undefined !== $.fn.select2 ) {
				$( '[data-s2-pages]' ).select2( {
					ajax: {
						url: classicSEO.ajaxurl + '?action=cpseo_search_pages',
						dataType: 'json',
						delay: 250,
					},
					width: '100%',
					minimumInputLength: 3,
				} )
			}

			// Let the user edit .htaccess only after they accept the changes.
			$( '#htaccess_accept_changes' ).on( 'change', function() {
				if ( this.checked ) {
					$( '#htaccess_content' ).prop( 'readonly', false )
				} else {
					$( '#htaccess_content' ).prop( 'readonly', true )
				}
			} )

			$( '.reset-options' ).on( 'click', function() {
				if ( confirm( 'Are you sure you want to reset settings?' ) ) {
					$( window ).off( 'beforeunload' )
					return true
				}

				return false
			} )

			const tabsContainer = $( '.cpseo-tabs' )
			setTimeout( function() {
				localStorage.removeItem( tabsContainer.attr( 'id' ) )
			}, 1000 )

			$( '.save-options' ).on( 'click', function() {
				const target = $( '> .cpseo-tabs-navigation > a.active', tabsContainer )
				localStorage.setItem( tabsContainer.attr( 'id' ), target.attr( 'href' ) )
				$( window ).off( 'beforeunload' )
				return true
			} )

			let saveWarn = false
			$( window ).on( 'load', function() {
				$( '.cmb-form' ).on( 'change', 'input, textarea, select', function() {
					saveWarn = true
				} )
			} )

			$( window ).on( 'beforeunload', function() {
				if ( saveWarn ) {
					return "Are you sure? You didn't finish the form!"
				}
			} )

			$( '.custom-sep' ).on( 'keyup', function() {
				const input = $( this )
				const value = input.text()

				input.closest( 'li' ).find( 'input.cmb2-option' ).val( value ).trigger( 'change' )
			} )
		},

		preview() {
			$( '[data-preview]' )
				.on( 'change', function() {
					const $this = $( this )
					let holder = null
					let title = ''

					if ( $this.is( ':radio' ) ) {
						holder = $this.closest( '.cmb-td' )
					}

					if ( null === holder ) {
						return
					}

					if ( holder.hasClass( 'done' ) ) {
						if ( $this.is( ':checked' ) ) {
							title = holder.find( 'h5' )
							title.text( title.data( 'title' ).format( $this.val() ) )
						}
						return
					}

					holder.addClass( 'done' )
					if ( 'title' === $this.data( 'preview' ) ) {
						let out = ''
						out += '<div class="cpseo-preview-title" data-title="Preview"><div>'
						out += '<h5 data-title="' + classicSEO.postTitle + ' {0} ' + classicSEO.blogName + '"></h5>'
						out += '<span>' + classicSEO.postUri + '</span>'
						out += '</div></div>'
						holder.append( out )

						title = holder.find( 'h5' )
						title.text( title.data( 'title' ).format( $this.val() ) )
					}
				} )
				.trigger( 'change' )
		},
	}

	window.classicSEOOptions.init()
} )
