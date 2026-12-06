package br.com.flipkeep.deck.presentation;

import java.time.Instant;
import java.util.UUID;

import br.com.flipkeep.deck.application.DeckMemberView;
import br.com.flipkeep.deck.domain.DeckRole;
import br.com.flipkeep.user.domain.Avatar;

public record DeckMemberResponse(UUID userId, String name, String username, Avatar avatar, DeckRole role, Instant joinedAt) {

	static DeckMemberResponse from(DeckMemberView view) {
		return new DeckMemberResponse(view.userId(), view.name(), view.username(), view.avatar(), view.role(), view.joinedAt());
	}
}
