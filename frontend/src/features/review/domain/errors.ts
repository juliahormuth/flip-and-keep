export class StudyDeckNotFoundError extends Error {
	constructor() {
		super('Deck not found');
		this.name = 'StudyDeckNotFoundError';
	}
}

export class StudyNotParticipantError extends Error {
	constructor() {
		super('Only participants can study the deck');
		this.name = 'StudyNotParticipantError';
	}
}

export class StudyFlashcardNotFoundError extends Error {
	constructor() {
		super('Flashcard not found');
		this.name = 'StudyFlashcardNotFoundError';
	}
}
