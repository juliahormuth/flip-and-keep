package br.com.flipkeep.friendship.presentation;

import java.time.Instant;
import java.util.UUID;

import br.com.flipkeep.friendship.application.FriendView;
import br.com.flipkeep.user.domain.Avatar;

public record FriendResponse(UUID userId, String name, String username, Avatar avatar, Instant since) {

	static FriendResponse from(FriendView view) {
		return new FriendResponse(view.userId(), view.name(), view.username(), view.avatar(), view.since());
	}
}
