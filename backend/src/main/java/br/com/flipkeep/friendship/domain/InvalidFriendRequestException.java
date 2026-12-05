package br.com.flipkeep.friendship.domain;

public class InvalidFriendRequestException extends RuntimeException {

	public InvalidFriendRequestException(String message) {
		super(message);
	}
}
