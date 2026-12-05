package br.com.flipkeep.deck.application;

import java.util.UUID;

public interface GetDeckUseCase {

	DeckView execute(UUID id, UUID requesterId);
}
