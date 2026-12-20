/*global wp*/
import { forEach, isUndefined, reduce } from 'lodash-es'

/**
 * The public API of the metabox: window.classicSEOApp.
 *
 * Other scripts, for example the ACF analysis, register as plugins. The app
 * waits for all plugins to be ready, and then refreshes the analysis.
 */
class App {
	constructor( metabox ) {
		window.classicSEOApp = this
		this.plugins = {}
		this.metabox = metabox
		this.metabox.initialize()

		setTimeout( this.init.bind( this ), 1500 )
	}

	/**
	 * Wait until all plugins are ready, then refresh. After 3 seconds, remove
	 * the plugins that are not ready.
	 *
	 * @param {number} timeElapsed Time waited, in milliseconds.
	 */
	init( timeElapsed = 0 ) {
		if ( this.ready() ) {
			this.refresh()
		} else if ( timeElapsed < 3000 ) {
			setTimeout( this.init.bind( this, timeElapsed += 50 ), 50 )
		} else {
			this.removePlugins()
		}
	}

	ready() {
		return reduce( this.plugins, ( isReady, status ) => isReady && 'ready' === status, true )
	}

	removePlugins() {
		forEach( this.plugins, ( status, pluginName ) => {
			if ( 'ready' !== status ) {
				console.error( 'Removing ' + pluginName + ' as it did not finish loading.' )
				delete this.plugins[ pluginName ]
			}
		} )

		this.refresh()
	}

	registerPlugin( pluginName, status = 'ready' ) {
		if ( 'string' !== typeof pluginName ) {
			console.error( pluginName + ' must be a non-empty string' )
			return false
		}

		if ( ! isUndefined( this.plugins[ pluginName ] ) ) {
			console.error( 'Plugin with name ' + pluginName + ' already exists' )
			return false
		}

		this.plugins[ pluginName ] = status
	}

	pluginReady( pluginName ) {
		if ( 'string' !== typeof pluginName ) {
			console.error( pluginName + ' must be a non-empty string' )
			return false
		}

		if ( isUndefined( this.plugins[ pluginName ] ) ) {
			console.error( 'Plugin: ' + pluginName + ' not found.' )
			return false
		}

		this.plugins[ pluginName ] = 'ready'
	}

	reloadPlugin( pluginName, type = 'content' ) {
		if ( 'string' !== typeof pluginName ) {
			console.error( pluginName + ' must be a non-empty string' )
			return false
		}

		if ( isUndefined( this.plugins[ pluginName ] ) ) {
			console.error( 'Plugin: ' + pluginName + ' not found.' )
			return false
		}

		this.refresh( type )
	}

	applyFilters( filter, value ) {
		return wp.hooks.applyFilters( filter, value )
	}

	/**
	 * Refresh a part of the preview and the analysis.
	 *
	 * @param {string} type Either content or title.
	 */
	refresh( type ) {
		if ( 'content' === type ) {
			this.metabox.updateDescriptionPreview()
		}

		if ( 'title' === type ) {
			this.metabox.updateTitlePreview()
		}
	}
}

export default App
