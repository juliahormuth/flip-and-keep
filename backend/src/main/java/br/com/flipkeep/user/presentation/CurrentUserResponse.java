package br.com.flipkeep.user.presentation;

import java.util.UUID;

public record CurrentUserResponse(UUID id, String email) {
}
