package br.com.flipkeep.deck.application;

import java.util.UUID;

import br.com.flipkeep.deck.domain.Visibility;

public record UpdateDeckCommand(UUID requesterId, UUID deckId, String name, String description,
		Visibility visibility) {
}
