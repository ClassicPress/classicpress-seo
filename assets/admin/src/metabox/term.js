import $ from 'jquery'
import App from './app'
import TermMetabox from './term-metabox'

$( function() {
	new App( new TermMetabox() )
} )
