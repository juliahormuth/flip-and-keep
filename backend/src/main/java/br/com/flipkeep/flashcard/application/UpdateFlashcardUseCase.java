package br.com.flipkeep.flashcard.application;

import br.com.flipkeep.flashcard.domain.Flashcard;

public interface UpdateFlashcardUseCase {

	Flashcard execute(UpdateFlashcardCommand command);
}
