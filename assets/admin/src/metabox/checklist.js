/*global classicSEO*/
import $ from 'jquery'
import { reduce } from 'lodash-es'

const scoreHtml = '<span class="score-text"><span class="score-icon"><svg viewBox="0 0 460 460" xmlns="http://www.w3.org/2000/svg" width="20"><g><path d="m462 234.84-76.17 3.43 13.43 21-127 81.18-126-52.93-146.26 60.97 10.14 24.34 136.1-56.71 128.57 54 138.69-88.61 13.43 21z"/><path d="m54.1 312.78 92.18-38.41 4.49 1.89v-54.58h-96.67zm210.9-223.57v235.05l7.26 3 89.43-57.05v-181zm-105.44 190.79 96.67 40.62v-165.19h-96.67z"/></g></svg></span> SEO: <strong>Not available</strong></span>'

/**
 * The SEO checklist and the SEO score.
 */
class CheckList {
	constructor( metabox ) {
		this.elem = $( '#cpseo-serp-checklist', metabox.elemMetabox )

		this.scoreText = classicSEO.showScore ? scoreHtml : ''
		this.fkScoreText = classicSEO.showScore ? '<span class="score-text">Not available</span>' : ''

		this.scoreElem = $( '<div class="misc-pub-section cpseo-seo-score">' + this.scoreText + '</div>' )
		this.scoreText = this.scoreElem.find( 'strong' )
		this.scoreField = $( '#cpseo_seo_score' )

		this.fkScoreElem = $( '<div class="cpseo-seo-score below-focus-keyword">' + this.fkScoreText + '</div>' )
		this.fkScoreText = this.fkScoreElem.find( 'span' )

		$( '#misc-publishing-actions' ).append( this.scoreElem )
		$( '.cmb-td', '.cmb2-id-cpseo-focus-keyword' ).append( this.fkScoreElem )

		this.events()
	}

	/**
	 * Show the result of each test.
	 *
	 * @param {Object} results Test results by test ID.
	 */
	display( results ) {
		$.each( results, ( id, result ) => {
			if ( undefined === result ) {
				return
			}

			const item = this.elem.find( '.seo-check-' + id )
			item.removeClass( 'test-ok test-gallery test-fail test-empty test-looking veryEasy difficult veryDifficult' )
			item.addClass( 'test-' + result.status )
			item.show()

			if ( 'calculateFleschReading' === id ) {
				item.addClass( result.factors[ 2 ] )
			}

			item.find( 'span:eq(0)' ).html( result.message )
		} )
	}

	/**
	 * Calculate the SEO score and show it.
	 *
	 * @param {Object} results Test results by test ID.
	 * @param {jQuery} elem    The focus keyword tag.
	 */
	setPrimaryKeywordStatus( results, elem ) {
		elem.removeClass( 'good-fk ok-fk bad-fk' )

		let score = reduce( results, ( sum, result ) => {
			if ( false === result ) {
				result = { score: 0 }
			}

			return sum + result.score
		}, 0 )

		score = score > 0 ? classicSEO.assessor.defaultScore + score : score

		// The old code wrote to the global `status`. Keep that.
		window.status = 'bad-fk'
		if ( score > 80 ) {
			window.status = 'good-fk'
		} else if ( score > 50 ) {
			window.status = 'ok-fk'
		}

		elem.removeClass( 'bad-fk ok-fk good-fk' )
		this.scoreElem.removeClass( 'bad-fk ok-fk good-fk' )
		this.fkScoreElem.removeClass( 'bad-fk ok-fk good-fk' )

		elem.addClass( window.status )
		this.scoreElem.addClass( window.status )
		this.fkScoreElem.addClass( window.status )

		this.scoreText.html( score + ' / 100' )
		this.fkScoreText.html( score + ' / 100' )
		this.scoreField.val( parseInt( score ) )
	}

	/**
	 * Show the status of a secondary focus keyword.
	 *
	 * @param {Object} results Test results by test ID.
	 * @param {jQuery} elem    The focus keyword tag.
	 */
	setSecondaryKeywordStatus( results, elem ) {
		elem.removeClass( 'good-fk ok-fk bad-fk' )

		const passed = reduce( results, ( sum, result ) => sum + ( undefined !== result && 'ok' === result.status ? 1 : 0 ), 0 )

		let status = 'good-fk'
		if ( passed < 3 ) {
			status = 2 === passed ? 'ok-fk' : 'bad-fk'
		}

		elem.addClass( status )
	}

	hidePrimary() {
		this.elem.find( 'li.is-primary' ).hide()
	}

	events() {
		this.elem.on( 'click', '.group-handle', ( event ) => {
			event.preventDefault()

			const group = $( event.target ).closest( '.cpseo-serp-group' )
			const layout = {}

			group.toggleClass( 'state-open state-closed' )
			this.updateGroupStatus( group )

			this.elem.find( '>.cpseo-serp-group' ).each( function() {
				const item = $( this )
				layout[ item.data( 'id' ) ] = item.hasClass( 'state-closed' ) ? 'closed' : 'open'
			} )

			$.ajax( {
				url: classicSEO.ajaxurl,
				type: 'POST',
				data: {
					action: 'cpseo_save_checklist_layout',
					security: classicSEO.security,
					layout,
				},
			} )
		} )
	}

	updateGroupStatus( groups ) {
		groups = groups || $( '.cpseo-serp-group' )
		groups.each( function() {
			const group = $( this )
			if ( group.find( 'li.test-fail' ).length < 1 && group.find( 'li.test-empty' ).length < 1 ) {
				group.find( '.group-status' ).addClass( 'passed' )
			} else {
				group.find( '.group-status' ).removeClass( 'passed' )
			}
		} )
	}
}

export default CheckList
