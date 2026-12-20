import $ from 'jquery'
import App from './app'
import UserMetabox from './user-metabox'

$( function() {
	new App( new UserMetabox() )
} )
