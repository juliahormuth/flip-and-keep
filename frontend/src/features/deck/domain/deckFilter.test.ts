import { describe, expect, it } from 'vitest';
import type { Deck, DeckRole } from './Deck';
import { filterDecks } from './deckFilter';

function deck(id: string, role: DeckRole | null): Deck {
	return { id, name: id, description: null, visibility: 'PRIVATE', createdAt: '2026-01-01T10:00:00Z', ownedByMe: role === 'OWNER', role };
}

const decks = [deck('mine', 'OWNER'), deck('edited', 'EDITOR'), deck('read', 'READER')];

describe('filterDecks', () => {
	it('keeps every deck for ALL', () => {
		expect(filterDecks(decks, 'ALL')).toEqual(decks);
	});

	it('keeps only the decks I own for OWNED', () => {
		expect(filterDecks(decks, 'OWNED').map((item) => item.id)).toEqual(['mine']);
	});

	it('keeps the decks where I am an editor or a reader for SHARED', () => {
		expect(filterDecks(decks, 'SHARED').map((item) => item.id)).toEqual(['edited', 'read']);
	});
});
