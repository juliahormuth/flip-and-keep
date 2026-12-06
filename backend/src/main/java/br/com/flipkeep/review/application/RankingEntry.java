package br.com.flipkeep.review.application;

import java.util.UUID;

import br.com.flipkeep.user.domain.Avatar;

public record RankingEntry(int position, UUID userId, String username, Avatar avatar, long reviewedFlashcards) {
}
