package br.com.flipkeep.flashcard.domain;

public class InvalidFlashcardException extends RuntimeException {

	public InvalidFlashcardException(String message) {
		super(message);
	}
}
