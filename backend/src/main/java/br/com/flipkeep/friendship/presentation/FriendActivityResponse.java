package br.com.flipkeep.friendship.presentation;

import java.time.LocalDate;
import java.util.UUID;

import br.com.flipkeep.friendship.application.FriendActivity;
import br.com.flipkeep.user.domain.Avatar;

public record FriendActivityResponse(UUID userId, String username, Avatar avatar, LocalDate day, long reviewedFlashcards) {

	static FriendActivityResponse from(FriendActivity activity) {
		return new FriendActivityResponse(activity.userId(), activity.username(), activity.avatar(), activity.day(),
				activity.reviewedFlashcards());
	}
}
