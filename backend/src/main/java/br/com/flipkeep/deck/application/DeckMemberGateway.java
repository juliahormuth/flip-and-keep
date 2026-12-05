package br.com.flipkeep.deck.application;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

import br.com.flipkeep.deck.domain.DeckMember;

public interface DeckMemberGateway {

	DeckMember save(DeckMember member);

	Optional<DeckMember> findByDeckAndUser(UUID deckId, UUID userId);

	List<DeckMember> findByUser(UUID userId);

	List<DeckMember> findByDeck(UUID deckId);

	void deleteById(UUID id);
}
