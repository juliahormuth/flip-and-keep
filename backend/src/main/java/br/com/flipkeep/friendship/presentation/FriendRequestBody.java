package br.com.flipkeep.friendship.presentation;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record FriendRequestBody(@NotBlank @Size(max = 21) String username) {
}
