import type { Deck } from './Deck';

export type DeckFilter = 'ALL' | 'OWNED' | 'SHARED';

export function filterDecks(decks: Deck[], filter: DeckFilter): Deck[] {
	if (filter === 'OWNED') return decks.filter((deck) => deck.role === 'OWNER');
	if (filter === 'SHARED') return decks.filter((deck) => deck.role === 'EDITOR' || deck.role === 'READER');
	return decks;
}
