package br.com.flipkeep.friendship.application;

import java.time.LocalDate;
import java.util.UUID;

import br.com.flipkeep.user.domain.Avatar;

public record FriendActivity(UUID userId, String username, Avatar avatar, LocalDate day, long reviewedFlashcards) {
}
