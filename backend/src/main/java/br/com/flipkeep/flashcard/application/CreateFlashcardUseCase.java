package br.com.flipkeep.flashcard.application;

import br.com.flipkeep.flashcard.domain.Flashcard;

public interface CreateFlashcardUseCase {

	Flashcard execute(CreateFlashcardCommand command);
}
