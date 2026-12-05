package br.com.flipkeep.friendship.application;

import java.util.List;
import java.util.UUID;

public interface ListFriendRequestsUseCase {

	List<FriendRequestView> execute(UUID userId);
}
