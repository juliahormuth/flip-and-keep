package br.com.flipkeep.deck.domain;

import java.util.UUID;

public class DeckNotFoundException extends RuntimeException {

	public DeckNotFoundException(UUID id) {
		super("Deck not found: " + id);
	}
}
