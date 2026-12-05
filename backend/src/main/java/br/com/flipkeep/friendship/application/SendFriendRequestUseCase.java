package br.com.flipkeep.friendship.application;

import java.util.UUID;

public interface SendFriendRequestUseCase {

	void execute(UUID requesterId, String username);
}
