/*global wp*/
import { isFunction, isNil } from 'lodash-es'

/**
 * Check if the block editor is on the page.
 *
 * @return {boolean} True if the block editor is available.
 */
export default function() {
	return (
		! isNil( window.wp ) &&
		! isNil( wp.data ) &&
		! isNil( wp.data.select( 'core/editor' ) ) &&
		isFunction( wp.data.select( 'core/editor' ).getEditedPostAttribute )
	)
}
