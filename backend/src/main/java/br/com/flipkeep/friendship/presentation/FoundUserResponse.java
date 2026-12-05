package br.com.flipkeep.friendship.presentation;

import java.util.UUID;

import br.com.flipkeep.friendship.application.FoundUser;
import br.com.flipkeep.friendship.application.UserRelation;
import br.com.flipkeep.user.domain.Avatar;

public record FoundUserResponse(UUID userId, String name, String username, Avatar avatar, UserRelation relation) {

	static FoundUserResponse from(FoundUser user) {
		return new FoundUserResponse(user.userId(), user.name(), user.username(), user.avatar(), user.relation());
	}
}
