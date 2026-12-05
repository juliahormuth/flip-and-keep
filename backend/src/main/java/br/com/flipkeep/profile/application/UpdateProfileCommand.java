package br.com.flipkeep.profile.application;

import java.util.UUID;

import br.com.flipkeep.user.domain.Avatar;

public record UpdateProfileCommand(UUID userId, String name, Avatar avatar) {
}
