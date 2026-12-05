package br.com.flipkeep.user.application;

import br.com.flipkeep.user.domain.User;

public interface AuthenticateUserUseCase {

	User execute(AuthenticateUserCommand command);
}
