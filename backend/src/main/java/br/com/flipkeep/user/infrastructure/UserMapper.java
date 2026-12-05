package br.com.flipkeep.user.infrastructure;

import br.com.flipkeep.user.domain.User;

final class UserMapper {

	private UserMapper() {
	}

	static UserJpaModel toModel(User user) {
		return new UserJpaModel(
				user.getId(),
				user.getName(),
				user.getUsername(),
				user.getEmail(),
				user.getPasswordHash(),
				user.getAvatar(),
				user.getCreatedAt());
	}

	static User toDomain(UserJpaModel model) {
		return User.restore(
				model.getId(),
				model.getName(),
				model.getUsername(),
				model.getEmail(),
				model.getPasswordHash(),
				model.getAvatar(),
				model.getCreatedAt());
	}
}
