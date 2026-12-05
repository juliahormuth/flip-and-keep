package br.com.flipkeep.profile.application;

import java.util.UUID;

public interface GetProfileUseCase {

	ProfileView execute(UUID userId);
}
