/**
 * Send an AJAX request to admin-ajax.php.
 */
import $ from 'jquery'

/**
 * @param {string} action Action name without the "cpseo_" prefix.
 * @param {Object} data   Request data.
 * @param {string} method HTTP method. The default is POST.
 *
 * @return {jqXHR} The jqXHR object.
 */
export default function ajax( action, data, method ) {
	return $.ajax( {
		url: classicSEO.ajaxurl,
		type: method || 'POST',
		dataType: 'json',
		data: $.extend(
			true,
			{
				action: 'cpseo_' + action,
				security: classicSEO.security,
			},
			data
		),
	} )
}
