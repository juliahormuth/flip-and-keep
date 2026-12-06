package br.com.flipkeep.invitation.presentation;

import java.time.Instant;
import java.util.UUID;

import br.com.flipkeep.deck.domain.DeckRole;
import br.com.flipkeep.invitation.application.MyInvitationView;

public record MyInvitationResponse(UUID id, UUID deckId, String deckName, String inviterName, String inviterUsername, DeckRole role,
		Instant createdAt) {

	static MyInvitationResponse from(MyInvitationView view) {
		return new MyInvitationResponse(view.id(), view.deckId(), view.deckName(), view.inviterName(), view.inviterUsername(), view.role(),
				view.createdAt());
	}
}
