package br.com.flipkeep.friendship.application;

import java.time.Instant;
import java.util.UUID;

import br.com.flipkeep.user.domain.Avatar;

public record FriendView(UUID userId, String name, String username, Avatar avatar, Instant since) {
}
