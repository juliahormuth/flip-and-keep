package br.com.flipkeep.invitation.application;

import java.util.UUID;

import br.com.flipkeep.deck.application.DeckView;

public interface AnswerInvitationUseCase {

	DeckView accept(UUID invitationId, UUID requesterId);

	void decline(UUID invitationId, UUID requesterId);
}
