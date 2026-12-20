/**
 * Build the admin scripts and styles.
 *
 * Usage: npm run build
 */
import * as esbuild from 'esbuild'
import * as sass from 'sass'
import { writeFileSync } from 'node:fs'

/**
 * Script entries: source file => built file.
 * The built files are in git, because the release ZIP ships them.
 */
const scripts = {
	'assets/admin/src/assessor/index.js': 'assets/admin/js/assessor.js',
	'assets/admin/src/metabox/post.js': 'assets/admin/js/post-metabox.js',
	'assets/admin/src/metabox/term.js': 'assets/admin/js/term-metabox.js',
	'assets/admin/src/metabox/user.js': 'assets/admin/js/user-metabox.js',
	'assets/admin/src/common.js': 'assets/admin/js/common.js',
	'assets/admin/src/option-panel.js': 'assets/admin/js/option-panel.js',
	'assets/admin/src/import-export.js': 'assets/admin/js/import-export.js',
	'assets/admin/src/post-list.js': 'assets/admin/js/post-list.js',
	'assets/admin/src/validate.js': 'assets/admin/js/validate.js',
	'assets/admin/src/dashboard.js': 'assets/admin/js/dashboard.js',
	'assets/admin/src/custom-fields.js': 'assets/admin/js/custom-fields.js',
	'assets/admin/src/product-description.js': 'assets/admin/js/product-description.js',
	'assets/admin/src/wplink.js': 'assets/admin/js/wplink.js',
	'assets/admin/src/acf.js': 'assets/admin/js/acf.js',
}

/**
 * Style entries: source file => built file.
 */
const styles = {
	'assets/admin/scss/dashboard.scss': 'assets/admin/css/dashboard.css',
	'assets/admin/scss/option-panel.scss': 'assets/admin/css/option-panel.css',
	'assets/admin/scss/post-list.scss': 'assets/admin/css/post-list.css',
	'assets/front/scss/cpseo-contact-info.scss': 'assets/front/css/cpseo-contact-info.css',
	'assets/front/scss/cpseo-seo-score.scss': 'assets/front/css/cpseo-seo-score.css',
	'assets/front/scss/cpseo-snippet.scss': 'assets/front/css/cpseo-snippet.css',
}

/**
 * Packages that ClassicPress loads as scripts. The bundle reads them from
 * the page globals and does not include them. PHP must enqueue the matching
 * script handle as a dependency.
 */
const globals = {
	jquery: 'window.jQuery',
	'@wordpress/hooks': 'window.wp.hooks',
}

const globalsPlugin = {
	name: 'globals',
	setup( build ) {
		const filter = new RegExp( '^(' + Object.keys( globals ).join( '|' ) + ')$' )

		build.onResolve( { filter }, ( args ) => ( {
			path: args.path,
			namespace: 'globals',
		} ) )

		build.onLoad( { filter: /.*/, namespace: 'globals' }, ( args ) => ( {
			contents: 'module.exports = ' + globals[ args.path ],
			loader: 'js',
		} ) )
	},
}

async function buildScripts() {
	for ( const [ source, target ] of Object.entries( scripts ) ) {
		await esbuild.build( {
			entryPoints: [ source ],
			outfile: target,
			bundle: true,
			format: 'iife',
			target: 'es2017',
			minify: true,
			legalComments: 'none',
			// The sentiment package can load other languages with a dynamic
			// require. The assessor uses only English, so the glob is empty.
			logOverride: { 'empty-glob': 'silent' },
			plugins: [ globalsPlugin ],
			logLevel: 'info',
		} )
	}
}

function buildStyles() {
	for ( const [ source, target ] of Object.entries( styles ) ) {
		const result = sass.compile( source, { style: 'compressed' } )
		writeFileSync( target, result.css + '\n' )
		console.log( 'Built ' + target )
	}
}

await buildScripts()
buildStyles()
