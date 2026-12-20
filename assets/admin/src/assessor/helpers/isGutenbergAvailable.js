/**
 * External dependencies
 */
import isNil from 'lodash/isNil'
import isFunction from 'lodash/isFunction'

/**
 * Check if the block editor is on the page.
 *
 * @return {boolean} True if the block editor is available.
 */
export default () => ! isNil( window.wp ) &&
	! isNil( wp.data ) &&
	! isNil( wp.data.select( 'core/editor' ) ) &&
	isFunction( wp.data.select( 'core/editor' ).getEditedPostAttribute )
