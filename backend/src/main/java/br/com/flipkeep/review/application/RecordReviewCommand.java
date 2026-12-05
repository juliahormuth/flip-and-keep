package br.com.flipkeep.review.application;

import java.util.UUID;

import br.com.flipkeep.review.domain.ReviewGrade;

public record RecordReviewCommand(UUID requesterId, UUID deckId, UUID flashcardId, ReviewGrade grade) {
}
