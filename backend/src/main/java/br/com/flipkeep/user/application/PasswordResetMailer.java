package br.com.flipkeep.user.application;

public interface PasswordResetMailer {

	void sendCode(String email, String code);
}
