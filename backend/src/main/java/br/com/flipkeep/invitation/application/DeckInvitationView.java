package br.com.flipkeep.invitation.application;

import java.time.Instant;
import java.util.UUID;

import br.com.flipkeep.deck.domain.DeckRole;

public record DeckInvitationView(UUID id, String inviteeName, DeckRole role, Instant createdAt) {
}
