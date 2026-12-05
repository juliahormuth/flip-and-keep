package br.com.flipkeep.user.domain;

import java.util.UUID;

public class UserNotFoundException extends RuntimeException {

	public UserNotFoundException(UUID id) {
		super("User " + id + " not found");
	}
}
