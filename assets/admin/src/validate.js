/**
 * Form field validation with the jQuery Validation plugin.
 */
import $ from 'jquery'

$( function() {
	window.classicSEOValidate = {
		init() {
			this.extendLibrary()
			this.watchFields()
		},

		extendLibrary() {
			// Add the regex rule.
			$.validator.addMethod(
				'regex',
				function( value, element, regexp ) {
					regexp = 'string' === typeof regexp ? regexp : $( element ).data( 'validate-pattern' )
					const re = new RegExp( regexp )
					return this.optional( element ) || re.test( value )
				},
				classicSEO.validationl10n.regexErrorDefault
			)

			// Add the default errors, for translation.
			$.extend( $.validator.messages, {
				required: classicSEO.validationl10n.requiredErrorDefault,
				email: classicSEO.validationl10n.emailErrorDefault,
				url: classicSEO.validationl10n.urlErrorDefault,
			} )

			// Set the default error class.
			$.extend( $.validator.defaults, { errorClass: 'invalid' } )
		},

		watchFields() {
			const self = this
			const fieldSelectors = 'input[type=text], input[type=password], input[type=url], input[type=email], input[type=number], textarea'

			$( '.cpseo-validate-field' ).on( 'focus', fieldSelectors, function() {
				self.fieldValidation( $( this ).closest( 'form' ) )
			} )
		},

		fieldValidation( form ) {
			if ( '1' === form.data( 'validated' ) ) {
				return false
			}

			form.data( 'validated', '1' ).validate()
			return true
		},
	}

	window.classicSEOValidate.init()
} )
