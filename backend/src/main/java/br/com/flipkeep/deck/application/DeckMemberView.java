package br.com.flipkeep.deck.application;

import java.time.Instant;
import java.util.UUID;

import br.com.flipkeep.deck.domain.DeckRole;
import br.com.flipkeep.user.domain.Avatar;

public record DeckMemberView(UUID userId, String name, String username, Avatar avatar, DeckRole role, Instant joinedAt) {
}
