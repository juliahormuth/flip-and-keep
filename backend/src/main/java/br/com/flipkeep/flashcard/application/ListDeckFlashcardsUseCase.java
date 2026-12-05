package br.com.flipkeep.flashcard.application;

import java.util.List;
import java.util.UUID;

import br.com.flipkeep.flashcard.domain.Flashcard;

public interface ListDeckFlashcardsUseCase {

	List<Flashcard> execute(UUID deckId, UUID requesterId);
}
