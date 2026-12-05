package br.com.flipkeep.review.application;

import br.com.flipkeep.flashcard.domain.Flashcard;

public record StudyCard(Flashcard flashcard, boolean newCard) {
}
