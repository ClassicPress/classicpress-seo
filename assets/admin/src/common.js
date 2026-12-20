/**
 * Shared admin code: tabs, field dependencies, variable inserter.
 * Other scripts use window.classicSEOAdmin.
 */
import $ from 'jquery'
import ajax from './helpers/ajax'

// Add String.prototype.format if it does not exist.
if ( ! String.prototype.format ) {
	String.prototype.format = function() {
		const args = arguments
		return this.replace( /{(\d+)}/g, function( match, number ) {
			return undefined !== args[ number ] ? args[ number ] : match
		} )
	}
}

// Replace trimRight() with a version that accepts the characters to trim.
// The default is the letter "s", not whitespace. Upstream wrote '\s' in a
// string, which is "s". Keep it to keep the old behavior.
String.prototype.trimRight = function( charlist = 's' ) {
	return this.replace( new RegExp( '[' + charlist + ']+$' ), '' )
}

$( function() {
	window.classicSEOAdmin = {
		init() {
			this.misc()
			this.tabs()
			this.dependencyManager()
		},

		misc() {
			if ( undefined !== $.fn.select2 ) {
				$( '[data-s2]' ).select2()
			}

			$( '.cmb-group-text-only,.cmb-group-fix-me' ).each( function() {
				const $this = $( this )
				const nested = $this.find( '.cmb-repeatable-group' )
				const th = nested.find( '> .cmb-row:eq(0) > .cmb-th' )

				$this.prepend( '<div class="cmb-th"><label>' + th.find( 'h2' ).text() + '</label></div>' )
				nested.find( '.cmb-add-row' ).append( '<span class="cmb2-metabox-description">' + th.find( 'p' ).text() + '</span>' )
				th.parent().remove()
			} )

			$( '.cpseo-collapsible-trigger' ).on( 'click', function( event ) {
				event.preventDefault()

				const trigger = $( this )
				const target = $( '#' + trigger.data( 'target' ) )

				trigger.toggleClass( 'open' )
				target.toggleClass( 'open' )
			} )
		},

		dependencyManager() {
			const self = this

			// Move the dependency of a group into the group.
			const elem = $( '.cmb-form, .cpseo-metabox-wrap' )
			$( '.cmb-repeat-group-wrap', elem ).each( function() {
				const $this = $( this )
				const dep = $this.next( '.cpseo-cmb-dependency.hidden' )

				if ( dep.length ) {
					$this.find( '> .cmb-td' ).append( dep )
				}
			} )

			$( '.cpseo-cmb-dependency', elem ).each( function() {
				self.loopDependencies( $( this ) )
			} )

			$( 'input, select', elem ).on( 'change', function() {
				const fieldName = $( this ).attr( 'name' )
				$( 'span[data-field="' + fieldName + '"]' ).each( function() {
					self.loopDependencies( $( this ).closest( '.cpseo-cmb-dependency' ) )
				} )
			} )
		},

		checkDependency( currentValue, desiredValue, comparison ) {
			// Multiple values.
			if ( 'string' === typeof desiredValue && desiredValue.includes( ',' ) && '=' === comparison ) {
				return desiredValue.includes( currentValue )
			}
			if ( 'string' === typeof desiredValue && desiredValue.includes( ',' ) && '!=' === comparison ) {
				return ! desiredValue.includes( currentValue )
			}

			return (
				( '=' === comparison && currentValue === desiredValue ) ||
				( '==' === comparison && currentValue === desiredValue ) ||
				( '>=' === comparison && currentValue >= desiredValue ) ||
				( '<=' === comparison && currentValue <= desiredValue ) ||
				( '>' === comparison && currentValue > desiredValue ) ||
				( '<' === comparison && currentValue < desiredValue ) ||
				( '!=' === comparison && currentValue !== desiredValue )
			)
		},

		loopDependencies( $container ) {
			const self = this
			const relation = $container.data( 'relation' )
			let passed = null

			$container.find( 'span' ).each( function() {
				const $this = $( this )
				const desiredValue = $this.data( 'value' )
				const comparison = $this.data( 'comparison' )
				const field = $( "[name='" + $this.data( 'field' ) + "']" )
				let fieldValue = field.val()

				if ( field.is( ':radio' ) ) {
					fieldValue = field.filter( ':checked' ).val()
				}

				if ( field.is( ':checkbox' ) ) {
					fieldValue = field.is( ':checked' )
				}

				const result = self.checkDependency( fieldValue, desiredValue, comparison )

				if ( 'or' === relation && result ) {
					passed = true
					return false
				}

				if ( 'and' === relation ) {
					passed = null === passed ? result : passed && result
				}
			} )

			let hideMe = $container.closest( '.cpseo-cmb-group' )
			if ( ! hideMe.length ) {
				hideMe = $container.closest( '.cmb-row' )
			}

			if ( passed ) {
				hideMe.slideDown( 300 )
			} else {
				hideMe.hide()
			}
		},

		tabs() {
			const tabNavigation = $( '.cpseo-tabs-navigation' )
			if ( ! tabNavigation.length ) {
				return
			}

			tabNavigation.each( function() {
				const wrapper = $( this )
				const container = wrapper.closest( '.cpseo-tabs' )
				const nav = $( '>a', wrapper )
				const panels = $( '>.cpseo-tabs-content>.cpseo-tab', container )
				const activeClass = wrapper.data( 'active-class' ) || 'active'

				nav.on( 'click', function() {
					const $this = $( this )
					const target = $this.attr( 'href' )

					nav.removeClass( activeClass )
					panels.hide()
					$this.addClass( activeClass )
					$( target ).show()

					return false
				} )

				let target = window.location.hash || window.localStorage.getItem( container.attr( 'id' ) )
				if ( null === target ) {
					nav.eq( 0 ).trigger( 'click' )
				} else {
					target = $( 'a[href="' + target + '"]', wrapper )
					if ( target.length ) {
						target.trigger( 'click' )
					} else {
						nav.eq( 0 ).trigger( 'click' )
					}
				}

				// Set the minimum height.
				tabNavigation.next().css( 'min-height', wrapper.outerHeight() )
			} )
		},

		variableInserter( isPreview ) {
			const self = this
			const fields = $( 'input[type=text], textarea', '.cpseo-supports-variables' )

			isPreview = undefined === isPreview ? true : isPreview

			if ( ! fields.length ) {
				return
			}

			fields.attr( 'autocomplete', 'off' )
			fields.wrap( '<div class="cpseo-variables-wrap"/>' )

			$( '.cpseo-variables-wrap' ).append(
				'<a href="#" class="cpseo-variables-button button button-secondary"><span class="dashicons dashicons-arrow-down-alt2"></span></a>'
			)

			if ( isPreview ) {
				$( '.cpseo-variables-wrap' ).after( '<div class="cpseo-variables-preview" data-title="Example"/>' )

				fields.on( 'cpseo_variable_change input', function( event ) {
					const holder = $( event.currentTarget )
					let value = self.replaceVariables( holder.val() )

					if ( 60 < value.length && -1 !== holder.attr( 'name' ).indexOf( 'title' ) ) {
						value = value.substring( 0, 60 ) + '...'
					}

					holder.parent().next( '.cpseo-variables-preview' ).html( value )
				} )

				fields.trigger( 'cpseo_variable_change' )
			}

			// Add the dropdown.
			const list = $( '<ul/>' )
			const dropdown = $( '<div class="cpseo-variables-dropdown"><input type="text" placeholder="Search &hellip;"></div>' )
			$.each( classicSEO.variables, function() {
				list.append(
					'<li data-var="%' + this.variable + '%"' + this.example + '><strong>' + this.name + '</strong><span>' + this.description + '</span></li>'
				)
			} )

			dropdown.append( list )
			$( '.cpseo-variables-wrap:eq(0)' ).append( dropdown )

			// Hide the dropdown on a click outside of it.
			const body = $( 'body' )
			const nots = $( '.cpseo-variables-button, .cpseo-variables-button *, .cpseo-variables-dropdown, .cpseo-variables-dropdown *' )
			body.on( 'click', function( event ) {
				if ( ! $( event.target ).is( nots ) ) {
					dropdown.hide()
				}
			} )

			// Open the dropdown.
			const input = dropdown.find( 'input' )
			const lis = dropdown.find( 'li' )
			body.on( 'click', '.cpseo-variables-button', function( event ) {
				event.preventDefault()
				$( this ).after( dropdown )
				lis.show()
				dropdown.show()
				input.val( '' ).focus()
			} )

			// Insert a variable.
			dropdown.on( 'click', 'li', function( event ) {
				event.preventDefault()

				const $this = $( this )
				const holder = $this.closest( '.cpseo-variables-wrap' ).find( '>:first-child' )

				holder.val( $.trim( holder.val() ) + ' ' + $this.data( 'var' ) )
				holder.trigger( 'cpseo_variable_change' ).trigger( 'input' )
				dropdown.hide()
			} )

			// Search.
			dropdown.on( 'keyup', 'input', function( event ) {
				event.preventDefault()

				const query = $( this ).val().toLowerCase()

				if ( 2 > query.length ) {
					lis.show()
					return
				}

				lis.hide().each( function() {
					const li = $( this )
					if ( -1 !== li.text().toLowerCase().indexOf( query ) ) {
						li.show()
					}
				} )
			} )
		},

		replaceVariables( text ) {
			$.each( classicSEO.variables, function( tag ) {
				if ( ! this.example ) {
					return true
				}

				// Replace (stuff) with \(.*?\).
				tag = tag.replace( /\([a-z]+\)/g, '\\(.*?\\)' )
				text = text.replace( new RegExp( '%+' + tag + '%+', 'g' ), this.example )
			} )

			return text
		},

		ajax,

		addNotice( msg, which, after, fadeout ) {
			which = which || 'error'
			fadeout = fadeout || false

			const notice = $( '<div class="notice notice-' + which + ' is-dismissible"><p>' + msg + '</p></div>' ).hide()
			after.next( '.notice' ).remove()
			after.after( notice )
			notice.slideDown()
			$( document ).trigger( 'wp-updates-notice-added' )
			if ( fadeout ) {
				setTimeout( function() {
					notice.fadeOut()
				}, fadeout )
			}
		},
	}

	window.classicSEOAdmin.init()
} )
