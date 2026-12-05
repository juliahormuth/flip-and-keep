package br.com.flipkeep.deck.application;

import br.com.flipkeep.deck.domain.Deck;
import br.com.flipkeep.deck.domain.DeckRole;

public record DeckView(Deck deck, DeckRole role) {

	public static DeckView ownedBy(Deck deck) {
		return new DeckView(deck, DeckRole.OWNER);
	}
}
