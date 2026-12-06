package br.com.flipkeep.review.presentation;

import java.util.UUID;

import br.com.flipkeep.review.application.RankingEntry;
import br.com.flipkeep.user.domain.Avatar;

public record RankingEntryResponse(int position, UUID userId, String username, Avatar avatar, long reviewedFlashcards,
		boolean me) {

	static RankingEntryResponse from(RankingEntry entry, UUID requesterId) {
		return new RankingEntryResponse(entry.position(), entry.userId(), entry.username(), entry.avatar(),
				entry.reviewedFlashcards(), entry.userId().equals(requesterId));
	}
}
