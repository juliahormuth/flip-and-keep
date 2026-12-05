package br.com.flipkeep.deck.domain;

public class InvalidDeckException extends RuntimeException {

	public InvalidDeckException(String message) {
		super(message);
	}
}
