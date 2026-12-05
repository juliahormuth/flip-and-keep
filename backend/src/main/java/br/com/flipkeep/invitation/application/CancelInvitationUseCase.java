package br.com.flipkeep.invitation.application;

import java.util.UUID;

public interface CancelInvitationUseCase {

	void execute(UUID deckId, UUID invitationId, UUID requesterId);
}
