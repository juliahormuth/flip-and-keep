package br.com.flipkeep.user.domain;

public class InvalidPasswordResetCodeException extends RuntimeException {

	public InvalidPasswordResetCodeException() {
		super("Invalid or expired code");
	}
}
