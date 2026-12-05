package br.com.flipkeep.deck.application;

import br.com.flipkeep.deck.domain.Deck;

public interface CreateDeckUseCase {

	Deck execute(CreateDeckCommand command);
}
