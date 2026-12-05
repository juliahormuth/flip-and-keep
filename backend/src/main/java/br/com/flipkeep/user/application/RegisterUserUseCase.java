package br.com.flipkeep.user.application;

import br.com.flipkeep.user.domain.User;

public interface RegisterUserUseCase {

	User execute(RegisterUserCommand command);
}
