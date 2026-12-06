import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { beforeEach, describe, expect, it } from 'vitest';
import { renderApp } from '../../../test/renderApp';
import { server } from '../../../test/server';

const deckDto = {
	id: 'd1',
	name: 'Anatomia',
	description: null,
	visibility: 'PRIVATE',
	createdAt: '2026-01-01T12:00:00Z',
	ownedByMe: true,
	role: 'OWNER',
};
const rita = { userId: 'u2', name: 'Rita', username: 'rita', avatar: 'DOG', role: 'READER', joinedAt: '2026-01-02T12:00:00Z' };

describe('DeckParticipantsPage', () => {
	beforeEach(() => {
		server.use(
			http.get('*/api/auth/me', () => HttpResponse.json({ id: 'u1', email: 'julia@example.com' })),
			http.get('*/api/decks/d1', () => HttpResponse.json(deckDto)),
			http.get('*/api/decks/d1/members', () => HttpResponse.json([])),
			http.get('*/api/decks/d1/invitations', () => HttpResponse.json([])),
		);
	});

	function findsRita(relation = 'NONE') {
		server.use(
			http.get('*/api/users', () =>
				HttpResponse.json([{ userId: 'u2', name: 'Rita', username: 'rita', avatar: 'CAT', relation }]),
			),
		);
	}

	async function searchFor(username: string) {
		await userEvent.type(await screen.findByLabelText('Nome de usuário'), username);
		await userEvent.click(screen.getByRole('button', { name: 'Pesquisar' }));
	}

	it('is reachable from the deck page by the owner only', async () => {
		renderApp('/decks/d1');

		await userEvent.click(await screen.findByRole('link', { name: 'Adicionar participante' }));

		expect(await screen.findByRole('heading', { name: 'Convidar participantes' })).toBeInTheDocument();
	});

	it('does not offer the owner controls to someone else', async () => {
		server.use(http.get('*/api/decks/d1', () => HttpResponse.json({ ...deckDto, ownedByMe: false, role: 'EDITOR' })));
		renderApp('/decks/d1/participants');

		expect(await screen.findByText('Só o dono do baralho pode convidar e remover participantes.')).toBeInTheDocument();
		expect(screen.queryByLabelText('Nome de usuário')).not.toBeInTheDocument();
	});

	it('finds the person by username and invites with the chosen role', async () => {
		findsRita();
		let body: unknown;
		server.use(
			http.post('*/api/decks/d1/invitations', async ({ request }) => {
				body = await request.json();
				return new HttpResponse(null, { status: 202 });
			}),
		);
		renderApp('/decks/d1/participants');

		await userEvent.click(await screen.findByRole('radio', { name: 'Editor' }));
		await searchFor('rita');
		expect(await screen.findByText('@rita')).toBeInTheDocument();
		await userEvent.click(screen.getByRole('button', { name: 'Convidar' }));

		expect(await screen.findByText('Convite enviado para Rita.')).toBeInTheDocument();
		expect(body).toEqual({ username: 'rita', role: 'EDITOR' });
	});

	it('says when nobody has that username', async () => {
		server.use(http.get('*/api/users', () => HttpResponse.json([])));
		renderApp('/decks/d1/participants');

		await searchFor('nobody');

		expect(await screen.findByText('Nenhum usuário encontrado.')).toBeInTheDocument();
		expect(screen.queryByRole('button', { name: 'Convidar' })).not.toBeInTheDocument();
	});

	it('does not offer to invite someone who already has the role', async () => {
		findsRita();
		server.use(http.get('*/api/decks/d1/members', () => HttpResponse.json([rita])));
		renderApp('/decks/d1/participants');
		await screen.findByRole('button', { name: 'Remover Rita' });

		await searchFor('rita');

		expect(await screen.findByText('Já participa como Leitor')).toBeInTheDocument();
		await userEvent.click(screen.getByRole('radio', { name: 'Editor' }));
		expect(screen.getByRole('button', { name: 'Convidar' })).toBeInTheDocument();
	});

	it('shows an error when the invitation is refused', async () => {
		findsRita();
		server.use(http.post('*/api/decks/d1/invitations', () => HttpResponse.json({ detail: 'x' }, { status: 400 })));
		renderApp('/decks/d1/participants');

		await searchFor('rita');
		await userEvent.click(await screen.findByRole('button', { name: 'Convidar' }));

		expect(await screen.findByRole('alert')).toHaveTextContent('Confira o nome de usuário');
	});

	it('lists the pending invitations only when there are some, and cancels one', async () => {
		let pending = [{ id: 'i1', inviteeName: 'Rita', role: 'READER', createdAt: '2026-01-02T12:00:00Z' }];
		server.use(
			http.get('*/api/decks/d1/invitations', () => HttpResponse.json(pending)),
			http.delete('*/api/decks/d1/invitations/i1', () => {
				pending = [];
				return new HttpResponse(null, { status: 204 });
			}),
		);
		renderApp('/decks/d1/participants');

		const list = await screen.findByRole('list', { name: 'Convites pendentes' });
		expect(within(list).getByText('Rita')).toBeInTheDocument();
		await userEvent.click(within(list).getByRole('button', { name: 'Cancelar convite de Rita' }));

		await waitFor(() => expect(screen.queryByRole('list', { name: 'Convites pendentes' })).not.toBeInTheDocument());
	});

	it('lists the participants with their usernames and removes one after confirmation', async () => {
		let members = [rita];
		server.use(
			http.get('*/api/decks/d1/members', () => HttpResponse.json(members)),
			http.delete('*/api/decks/d1/members/u2', () => {
				members = [];
				return new HttpResponse(null, { status: 204 });
			}),
		);
		renderApp('/decks/d1/participants');

		const list = await screen.findByRole('list', { name: 'Participantes' });
		expect(await screen.findByRole('heading', { name: 'Participantes (2)' })).toBeInTheDocument();
		expect(within(list).getByText('@rita')).toBeInTheDocument();
		expect(within(list).getByText('Leitor')).toBeInTheDocument();
		await userEvent.click(within(list).getByRole('button', { name: 'Remover Rita' }));
		const dialog = await screen.findByRole('alertdialog', { name: 'Remover participante?' });
		await userEvent.click(within(dialog).getByRole('button', { name: 'Remover' }));

		expect(await screen.findByText('Apenas você')).toBeInTheDocument();
	});

	it('shows a message when removing fails', async () => {
		server.use(
			http.get('*/api/decks/d1/members', () => HttpResponse.json([rita])),
			http.delete('*/api/decks/d1/members/u2', () => HttpResponse.json({ detail: 'x' }, { status: 404 })),
		);
		renderApp('/decks/d1/participants');

		await userEvent.click(await screen.findByRole('button', { name: 'Remover Rita' }));
		await userEvent.click(within(await screen.findByRole('alertdialog')).getByRole('button', { name: 'Remover' }));

		expect(await screen.findByText('Essa pessoa já não participa do baralho.')).toBeInTheDocument();
	});
});
