package br.com.flipkeep.invitation.application;

import java.time.Instant;
import java.util.UUID;

import br.com.flipkeep.deck.domain.DeckRole;

public record MyInvitationView(UUID id, UUID deckId, String deckName, String inviterName, String inviterUsername, DeckRole role,
		Instant createdAt) {
}
