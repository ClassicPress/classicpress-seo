import $ from 'jquery'
import App from './app'
import PostMetabox from './post-metabox'

$( function() {
	new App( new PostMetabox() )
} )
