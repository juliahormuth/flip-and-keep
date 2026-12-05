package br.com.flipkeep.profile.application;

import br.com.flipkeep.user.domain.User;

public record ProfileView(User user, int reviewedDays, int streakDays, int friends) {
}
