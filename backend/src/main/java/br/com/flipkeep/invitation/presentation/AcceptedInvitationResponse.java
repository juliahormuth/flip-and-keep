package br.com.flipkeep.invitation.presentation;

import java.util.UUID;

import br.com.flipkeep.deck.application.DeckView;
import br.com.flipkeep.deck.domain.DeckRole;

public record AcceptedInvitationResponse(UUID deckId, DeckRole role) {

	static AcceptedInvitationResponse from(DeckView view) {
		return new AcceptedInvitationResponse(view.deck().getId(), view.role());
	}
}
