package br.com.flipkeep.friendship.application;

import java.util.UUID;

import br.com.flipkeep.user.domain.Avatar;

public record FoundUser(UUID userId, String name, String username, Avatar avatar, UserRelation relation) {
}
