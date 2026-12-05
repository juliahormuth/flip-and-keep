package br.com.flipkeep.invitation.application;

import java.util.UUID;

import br.com.flipkeep.deck.domain.DeckRole;

public record InviteToDeckCommand(UUID requesterId, UUID deckId, String username, DeckRole role) {
}
