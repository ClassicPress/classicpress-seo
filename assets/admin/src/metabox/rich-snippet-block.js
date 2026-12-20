/*global wp, classicSEO*/

/**
 * Register the Rich Snippet block for the block editor.
 */
export default function() {
	const { __ } = wp.i18n
	const { registerBlockType } = wp.blocks
	const el = wp.element.createElement
	const { ServerSideRender, TextControl } = wp.components
	const { InspectorControls } = wp.editor

	const icon = el( 'svg', { width: 30, height: 30, viewBox: '0 0 460 460' },
		el( 'g', { fill: '#444' },
			el( 'path', { d: 'm462 234.84-76.17 3.43 13.43 21-127 81.18-126-52.93-146.26 60.97 10.14 24.34 136.1-56.71 128.57 54 138.69-88.61 13.43 21z' } ),
			el( 'path', { d: 'm54.1 312.78 92.18-38.41 4.49 1.89v-54.58h-96.67zm210.9-223.57v235.05l7.26 3 89.43-57.05v-181zm-105.44 190.79 96.67 40.62v-165.19h-96.67z' } )
		)
	)

	registerBlockType( 'cpseo/rich-snippet', {
		title: __( 'Classic SEO Rich Snippet', 'cpseo' ),
		icon,
		category: 'common',
		keywords: [ __( 'rich-snippet', 'cpseo' ), __( 'Classic SEO', 'cpseo' ) ],
		attributes: {
			id: {
				default: classicSEO.objectID,
			},
		},

		edit( props ) {
			const { setAttributes, attributes } = props
			attributes.id = attributes.id ? attributes.id : classicSEO.objectID

			return el( 'div', {}, [
				el( ServerSideRender, {
					block: 'cpseo/rich-snippet',
					attributes,
				} ),
				el( InspectorControls, {}, [
					el( TextControl, {
						value: attributes.id,
						label: __( 'Post ID', 'cpseo' ),
						onChange( value ) {
							setAttributes( { id: value } )
						},
						type: 'number',
						min: 1,
						step: 1,
					} ),
				] ),
			] )
		},

		save() {
			return null
		},
	} )
}
