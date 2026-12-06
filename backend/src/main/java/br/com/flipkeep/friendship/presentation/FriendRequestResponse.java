package br.com.flipkeep.friendship.presentation;

import java.time.Instant;
import java.util.UUID;

import br.com.flipkeep.friendship.application.FriendRequestView;
import br.com.flipkeep.user.domain.Avatar;

public record FriendRequestResponse(UUID id, FriendRequestView.Direction direction, UUID userId, String name, String username,
		Avatar avatar, Instant createdAt) {

	static FriendRequestResponse from(FriendRequestView view) {
		return new FriendRequestResponse(view.id(), view.direction(), view.userId(), view.name(), view.username(), view.avatar(),
				view.createdAt());
	}
}
