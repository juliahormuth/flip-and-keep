package br.com.flipkeep.friendship.application;

import java.time.Instant;
import java.util.UUID;

import br.com.flipkeep.user.domain.Avatar;

public record FriendRequestView(UUID id, Direction direction, UUID userId, String name, String username, Avatar avatar,
		Instant createdAt) {

	public enum Direction {
		INCOMING,
		OUTGOING
	}
}
