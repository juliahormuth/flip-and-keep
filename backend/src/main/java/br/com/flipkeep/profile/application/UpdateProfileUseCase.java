package br.com.flipkeep.profile.application;

import br.com.flipkeep.user.domain.User;

public interface UpdateProfileUseCase {

	User execute(UpdateProfileCommand command);
}
