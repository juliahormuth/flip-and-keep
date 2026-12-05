package br.com.flipkeep.deck.application;

import java.util.UUID;

import br.com.flipkeep.deck.domain.Visibility;

public record CreateDeckCommand(UUID ownerId, String name, String description, Visibility visibility) {
}
