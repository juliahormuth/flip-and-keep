package br.com.flipkeep.deck.application;

import br.com.flipkeep.deck.domain.Deck;
import br.com.flipkeep.deck.domain.DeckRole;

public record DeckAccess(Deck deck, DeckRole role) {

	public DeckView toView() {
		return new DeckView(deck, role);
	}
}
