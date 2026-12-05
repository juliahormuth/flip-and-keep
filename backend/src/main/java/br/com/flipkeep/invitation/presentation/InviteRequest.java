package br.com.flipkeep.invitation.presentation;

import java.util.UUID;

import br.com.flipkeep.deck.domain.DeckRole;
import br.com.flipkeep.invitation.application.InviteToDeckCommand;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record InviteRequest(@NotBlank @Size(max = 21) String username, @NotNull DeckRole role) {

	InviteToDeckCommand toCommand(UUID requesterId, UUID deckId) {
		return new InviteToDeckCommand(requesterId, deckId, username, role);
	}
}
