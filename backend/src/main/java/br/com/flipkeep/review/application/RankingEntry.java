package br.com.flipkeep.review.application;

import java.util.UUID;

import br.com.flipkeep.user.domain.Avatar;

public record RankingEntry(int position, UUID userId, String name, Avatar avatar, long reviewedFlashcards) {
}
