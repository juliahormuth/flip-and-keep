package br.com.flipkeep.user.application;

import java.time.Duration;

public record LoginAttemptPolicy(int maxFailures, Duration window) {
}
