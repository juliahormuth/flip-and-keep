import { expect, test as base } from '@playwright/test';
import type { Browser, Locator, Page, TestInfo } from '@playwright/test';
import { loginThroughTheUi, logoutThroughTheUi } from './helpers';

// Acceptance cases of the test plan: every use case has a success case and an error case.
const PASSWORD = 'Teste12345';
const FRONT = 'Frente (pergunta, conceito ou palavra)';
const BACK = 'Verso (resposta ou tradução)';

interface Person {
	name: string;
	username: string;
	email: string;
}

interface Session extends Person {
	page: Page;
}

type NewSession = (firstName: string) => Promise<Session>;

const test = base.extend<{ ana: Session; join: NewSession }>({
	join: async ({ browser }, provide) => {
		const closers: (() => Promise<void>)[] = [];
		await provide((firstName) => openSession(browser, firstName, closers));
		for (const close of closers) await close();
	},
	ana: async ({ page }, provide) => {
		const ana = person('Ana');
		await register(page, ana);
		await provide({ ...ana, page });
	},
});

function person(firstName: string): Person {
	const username = `${firstName.toLowerCase()}.${Math.random().toString(36).slice(2, 8)}`;
	return { name: `${firstName} Teste`, username, email: `${username}@example.com` };
}

async function openSession(browser: Browser, firstName: string, closers: (() => Promise<void>)[]): Promise<Session> {
	const context = await browser.newContext();
	closers.push(() => context.close());
	const page = await context.newPage();
	const someone = person(firstName);
	await register(page, someone);
	return { ...someone, page };
}

async function fillRegistration(page: Page, who: Person): Promise<void> {
	await page.goto('/register');
	await page.getByLabel('Nome', { exact: true }).fill(who.name);
	await page.getByLabel('Nome de usuário').fill(who.username);
	await page.getByLabel('E-mail').fill(who.email);
	await page.getByLabel('Senha', { exact: true }).fill(PASSWORD);
	await page.getByRole('button', { name: 'Criar conta' }).click();
}

async function register(page: Page, who: Person): Promise<void> {
	await fillRegistration(page, who);
	await expect(page.getByRole('heading', { name: 'Início' })).toBeVisible();
}

async function evidence(page: Page, testInfo: TestInfo, observed: Record<string, string> = {}): Promise<void> {
	for (const [key, value] of Object.entries(observed)) {
		testInfo.annotations.push({ type: key, description: value });
	}
	const directory = process.env.EVIDENCE_DIR;
	if (directory) {
		const id = testInfo.title.slice(0, 4);
		await page.screenshot({ path: `${directory}/${id}-${testInfo.project.name}.png`, animations: 'disabled' });
	}
}

async function text(locator: Locator): Promise<string> {
	await expect(locator).toBeVisible();
	return (await locator.innerText()).replace(/\s+/g, ' ').trim();
}

function menu(page: Page, name: string | RegExp): Locator {
	return page.getByRole('navigation', { name: 'Menu principal' }).getByRole('link', { name });
}

async function createDeck(page: Page, name: string, visibility: 'Público' | 'Privado' = 'Privado'): Promise<string> {
	await page.goto('/decks/new');
	await page.getByLabel('Nome').fill(name);
	if (visibility === 'Público') await page.getByLabel(/Público/).check();
	await page.getByRole('button', { name: 'Criar baralho' }).click();
	await expect(page.getByRole('heading', { name })).toBeVisible();
	return page.url();
}

async function addFlashcard(page: Page, front: string, back: string): Promise<void> {
	await page.getByRole('link', { name: 'Novo flashcard' }).click();
	await page.getByLabel(FRONT).fill(front);
	await page.getByLabel(BACK).fill(back);
	await page.getByRole('button', { name: 'Salvar flashcard' }).click();
	await expect(page.getByRole('listitem').filter({ hasText: front })).toBeVisible();
}

async function deckWithCard(page: Page, visibility: 'Público' | 'Privado' = 'Privado', name = 'Anatomia'): Promise<string> {
	const url = await createDeck(page, name, visibility);
	await addFlashcard(page, 'Qual é o osso do braço?', 'Úmero');
	return url;
}

// The list may already be open, because the app remembers the choice.
async function showFlashcards(page: Page): Promise<void> {
	const toggle = page.getByRole('button', { name: /^(Exibir|Ocultar) flashcards$/ });
	await expect(toggle).toBeVisible();
	if ((await toggle.getAttribute('aria-expanded')) === 'false') await toggle.click();
	await expect(toggle).toHaveAttribute('aria-expanded', 'true');
}

async function joinDeck(page: Page, url: string): Promise<void> {
	await page.goto(url);
	await page.getByRole('button', { name: 'Participar' }).click();
	await expect(page.getByText('Você participa como Leitor')).toBeVisible();
}

async function studyOneCard(page: Page): Promise<void> {
	await page.getByRole('button', { name: 'Mostrar resposta' }).click();
	await page.getByRole('button', { name: /Bom/ }).click();
	await expect(page.getByRole('heading', { name: 'Sessão concluída' })).toBeVisible();
}

async function searchUser(page: Page, scope: Page | Locator, username: string): Promise<void> {
	await scope.getByLabel(scope === page ? 'Adicionar amigo' : 'Nome de usuário').fill(username);
	await scope.getByRole('button', { name: 'Pesquisar' }).click();
}

async function openInviteDialog(page: Page): Promise<Locator> {
	if (!page.url().endsWith('/participants')) {
		await page.getByRole('link', { name: 'Adicionar participante' }).click();
	}
	return page.locator('main');
}

async function invite(owner: Page, guest: Person, role: 'Leitor' | 'Editor'): Promise<void> {
	const dialog = await openInviteDialog(owner);
	await dialog.getByLabel(role, { exact: true }).check({ force: true });
	await searchUser(owner, dialog, guest.username);
	await dialog.getByRole('button', { name: 'Convidar' }).click();
	await expect(owner.getByText(/Convite enviado para/)).toBeVisible();
}

async function invitedMember(ana: Session, join: NewSession, role: 'Leitor' | 'Editor') {
	const url = await deckWithCard(ana.page);
	const bruno = await join('Bruno');
	await invite(ana.page, bruno, role);
	await bruno.page.goto('/invitations');
	await bruno.page.getByRole('button', { name: 'Aceitar' }).click();
	await expect(bruno.page.getByText(`Você participa como ${role}`)).toBeVisible();
	return { bruno, url };
}

async function sendFriendRequest(from: Session, to: Person): Promise<void> {
	await from.page.goto('/friends');
	await searchUser(from.page, from.page, to.username);
	await from.page.getByRole('button', { name: 'Enviar pedido' }).click();
	await expect(from.page.getByRole('list', { name: 'Pedidos enviados' })).toBeVisible();
}

async function befriend(ana: Session, bruno: Session): Promise<void> {
	await sendFriendRequest(ana, bruno);
	await bruno.page.goto('/friends');
	await bruno.page.getByRole('button', { name: /Aceitar pedido de/ }).click();
	await expect(bruno.page.getByRole('list', { name: 'Seus amigos' })).toBeVisible();
}

test.describe('account', () => {
	test('CT01 registers an account with valid data', async ({ page }, testInfo) => {
		await register(page, person('Ana'));

		await evidence(page, testInfo);
	});

	test('CT02 refuses a username that is already taken', async ({ ana, join }, testInfo) => {
		const bruno = await join('Bruno');
		await logoutThroughTheUi(bruno.page);

		await fillRegistration(bruno.page, { ...person('Carla'), username: ana.username });

		const message = await text(bruno.page.getByRole('alert'));
		expect(message).toBe('Este nome de usuário já está em uso.');
		await expect(bruno.page).toHaveURL(/\/register$/);
		await evidence(bruno.page, testInfo, { message });
	});

	test('CT03 signs in with the right credentials', async ({ ana }, testInfo) => {
		await logoutThroughTheUi(ana.page);

		await loginThroughTheUi(ana.page, ana.email, PASSWORD);

		await expect(ana.page.getByRole('heading', { name: 'Início' })).toBeVisible();
		await evidence(ana.page, testInfo);
	});

	test('CT04 refuses a wrong password', async ({ ana }, testInfo) => {
		await logoutThroughTheUi(ana.page);

		await loginThroughTheUi(ana.page, ana.email, 'errada123');

		const message = await text(ana.page.getByRole('alert'));
		expect(message).toBe('E-mail ou senha inválidos.');
		await evidence(ana.page, testInfo, { message });
	});

	test('CT05 signs out', async ({ ana }, testInfo) => {
		await ana.page.getByRole('button', { name: 'Sair' }).click();

		await expect(ana.page.getByRole('heading', { name: 'Entrar' })).toBeVisible();
		await evidence(ana.page, testInfo);
	});

	test('CT06 blocks protected pages after signing out', async ({ ana }, testInfo) => {
		await logoutThroughTheUi(ana.page);

		await ana.page.goto('/profile');

		await expect(ana.page.getByRole('heading', { name: 'Entrar' })).toBeVisible();
		await expect(ana.page.getByText(ana.email)).toHaveCount(0);
		await evidence(ana.page, testInfo);
	});

	// CT07 (reset with the right code) is run by hand: this environment sends no e-mail.

	test('CT08 refuses a wrong reset code', async ({ ana }, testInfo) => {
		await logoutThroughTheUi(ana.page);
		await ana.page.getByRole('link', { name: 'Esqueci minha senha' }).click();
		await expect(ana.page.getByRole('heading', { name: 'Recuperar conta' })).toBeVisible();
		await ana.page.getByLabel('E-mail').fill(ana.email);
		await ana.page.getByRole('button', { name: 'Enviar código' }).click();
		await ana.page.getByLabel('Código', { exact: true }).fill('000000');
		await ana.page.getByLabel('Nova senha', { exact: true }).fill('Teste67890');
		await ana.page.getByRole('button', { name: 'Alterar senha' }).click();

		const message = await text(ana.page.getByRole('alert'));
		expect(message).toBe('Código inválido ou expirado.');
		await evidence(ana.page, testInfo, { message });
		await ana.page.goto('/login');
		await loginThroughTheUi(ana.page, ana.email, PASSWORD);
		await expect(ana.page.getByRole('heading', { name: 'Início' })).toBeVisible();
	});
});

test.describe('profile', () => {
	test('CT09 shows the signed-in user data', async ({ ana }, testInfo) => {
		await ana.page.getByRole('link', { name: 'Meu perfil' }).click();

		await expect(ana.page.getByRole('heading', { name: ana.name })).toBeVisible();
		await expect(ana.page.getByRole('main').getByText(`@${ana.username}`)).toBeVisible();
		await expect(ana.page.getByRole('main').getByText(ana.email)).toBeVisible();
		await expect(ana.page.getByRole('list', { name: 'Sua atividade' })).toBeVisible();
		await evidence(ana.page, testInfo);
	});

	test('CT10 does not reveal an e-mail to other users', async ({ ana, join }, testInfo) => {
		const bruno = await join('Bruno');
		await bruno.page.goto('/friends');

		await searchUser(bruno.page, bruno.page, ana.username);

		const found = bruno.page.getByRole('group', { name: 'Usuário encontrado' });
		await expect(found).toContainText(ana.name);
		await expect(bruno.page.getByText(ana.email)).toHaveCount(0);
		await evidence(bruno.page, testInfo);
	});

	test('CT11 changes the profile name', async ({ ana }, testInfo) => {
		await ana.page.goto('/profile');
		await ana.page.getByLabel('Nome', { exact: true }).fill('Ana Souza');
		await ana.page.getByRole('button', { name: 'Salvar alterações' }).click();

		const message = await text(ana.page.getByRole('status'));
		expect(message).toBe('Perfil salvo.');
		await expect(ana.page.getByRole('heading', { name: 'Ana Souza' })).toBeVisible();
		await evidence(ana.page, testInfo, { message });
	});

	test('CT12 refuses a blank profile name', async ({ ana }, testInfo) => {
		await ana.page.goto('/profile');
		await ana.page.getByLabel('Nome', { exact: true }).fill('');
		await ana.page.getByRole('button', { name: 'Salvar alterações' }).click();

		await expect(ana.page.getByText('Informe seu nome.')).toBeVisible();
		await evidence(ana.page, testInfo, { message: 'Informe seu nome.' });
		await ana.page.reload();
		await expect(ana.page.getByRole('heading', { name: ana.name })).toBeVisible();
	});

	test('CT13 changes the profile icon', async ({ ana }, testInfo) => {
		await ana.page.goto('/profile');
		await ana.page.getByLabel('Panda').check({ force: true });
		await ana.page.getByRole('button', { name: 'Salvar alterações' }).click();

		const message = await text(ana.page.getByRole('status'));
		expect(message).toBe('Perfil salvo.');
		await ana.page.reload();
		await expect(ana.page.getByLabel('Panda')).toBeChecked();
		await evidence(ana.page, testInfo, { message });
	});

	test('CT14 keeps the icon when the change is not saved', async ({ ana }, testInfo) => {
		await ana.page.goto('/profile');
		await ana.page.getByLabel('Panda').check({ force: true });

		await ana.page.reload();

		await expect(ana.page.getByLabel('Gato')).toBeChecked();
		await evidence(ana.page, testInfo);
	});
});

test.describe('decks', () => {
	test('CT15 creates a deck', async ({ ana }, testInfo) => {
		await createDeck(ana.page, 'Anatomia');
		await menu(ana.page, 'Início').click();

		const deck = ana.page.getByRole('list', { name: 'Seus baralhos' }).getByRole('article');
		await expect(deck).toContainText('Anatomia');
		await expect(deck.getByText('Dono')).toBeVisible();
		await evidence(ana.page, testInfo);
	});

	test('CT16 refuses a deck without a name', async ({ ana }, testInfo) => {
		await ana.page.goto('/decks/new');
		await ana.page.getByRole('button', { name: 'Criar baralho' }).click();

		await expect(ana.page.getByText('Informe o nome do baralho.')).toBeVisible();
		await evidence(ana.page, testInfo, { message: 'Informe o nome do baralho.' });
		await menu(ana.page, 'Início').click();
		await expect(ana.page.getByRole('heading', { name: 'Seus baralhos aparecerão aqui' })).toBeVisible();
	});

	test('CT17 lists the user decks with visibility and role', async ({ ana }, testInfo) => {
		await createDeck(ana.page, 'Anatomia');
		await createDeck(ana.page, 'Biologia', 'Público');

		await menu(ana.page, 'Início').click();

		const decks = ana.page.getByRole('list', { name: 'Seus baralhos' }).getByRole('article');
		await expect(decks).toHaveCount(2);
		await expect(decks.filter({ hasText: 'Anatomia' })).toContainText('Privado');
		await expect(decks.filter({ hasText: 'Biologia' })).toContainText('Público');
		await expect(decks.getByText('Dono')).toHaveCount(2);
		await evidence(ana.page, testInfo);
	});

	test('CT18 does not list private decks of other users', async ({ ana, join }, testInfo) => {
		await createDeck(ana.page, 'Anatomia');

		const bruno = await join('Bruno');

		await expect(bruno.page.getByRole('heading', { name: 'Seus baralhos aparecerão aqui' })).toBeVisible();
		await expect(bruno.page.getByText('Anatomia')).toHaveCount(0);
		await evidence(bruno.page, testInfo);
	});

	test('CT19 edits a deck', async ({ ana }, testInfo) => {
		await createDeck(ana.page, 'Anatomia');
		await ana.page.getByRole('link', { name: 'Editar', exact: true }).click();
		await ana.page.getByLabel('Nome').fill('Anatomia humana');
		await ana.page.getByLabel('Descrição (opcional)').fill('Ossos e músculos');
		await ana.page.getByRole('button', { name: 'Salvar alterações' }).click();

		await expect(ana.page.getByRole('heading', { name: 'Anatomia humana' })).toBeVisible();
		await expect(ana.page.getByText('Ossos e músculos')).toBeVisible();
		await evidence(ana.page, testInfo);
	});

	test('CT20 refuses a blank name when editing a deck', async ({ ana }, testInfo) => {
		const url = await createDeck(ana.page, 'Anatomia');
		await ana.page.getByRole('link', { name: 'Editar', exact: true }).click();
		await ana.page.getByLabel('Nome').fill('');
		await ana.page.getByRole('button', { name: 'Salvar alterações' }).click();

		await expect(ana.page.getByText('Informe o nome do baralho.')).toBeVisible();
		await evidence(ana.page, testInfo, { message: 'Informe o nome do baralho.' });
		await ana.page.goto(url);
		await expect(ana.page.getByRole('heading', { name: 'Anatomia' })).toBeVisible();
	});

	test('CT21 deletes a deck after confirmation', async ({ ana }, testInfo) => {
		await createDeck(ana.page, 'Anatomia');
		await ana.page.getByRole('button', { name: 'Excluir', exact: true }).click();
		await ana.page.getByRole('alertdialog').getByRole('button', { name: 'Excluir baralho' }).click();

		await expect(ana.page.getByRole('heading', { name: 'Seus baralhos aparecerão aqui' })).toBeVisible();
		await evidence(ana.page, testInfo);
	});

	test('CT22 keeps the deck when the deletion is cancelled', async ({ ana }, testInfo) => {
		await createDeck(ana.page, 'Anatomia');
		await ana.page.getByRole('button', { name: 'Excluir', exact: true }).click();
		await ana.page.getByRole('alertdialog').getByRole('button', { name: 'Cancelar' }).click();

		await expect(ana.page.getByRole('alertdialog')).toBeHidden();
		await expect(ana.page.getByRole('heading', { name: 'Anatomia' })).toBeVisible();
		await evidence(ana.page, testInfo);
	});
});

test.describe('flashcards', () => {
	test('CT23 creates a flashcard', async ({ ana }, testInfo) => {
		await deckWithCard(ana.page);

		await expect(ana.page.getByRole('heading', { name: 'Flashcards (1)' })).toBeVisible();
		await evidence(ana.page, testInfo);
	});

	test('CT24 refuses a flashcard without a back', async ({ ana }, testInfo) => {
		await createDeck(ana.page, 'Anatomia');
		await ana.page.getByRole('link', { name: 'Novo flashcard' }).click();
		await ana.page.getByLabel(FRONT).fill('Qual é o osso do braço?');
		await ana.page.getByRole('button', { name: 'Salvar flashcard' }).click();

		await expect(ana.page.getByText('Escreva o verso do flashcard.')).toBeVisible();
		await evidence(ana.page, testInfo, { message: 'Escreva o verso do flashcard.' });
	});

	test('CT25 lists the flashcards of a deck', async ({ ana }, testInfo) => {
		const url = await deckWithCard(ana.page);
		await ana.page.goto(url);

		await showFlashcards(ana.page);

		const card = ana.page.getByRole('listitem').filter({ hasText: 'Qual é o osso do braço?' });
		await expect(card).toContainText('Úmero');
		await evidence(ana.page, testInfo);
	});

	test('CT26 hides the flashcards of a private deck from other users', async ({ ana, join }, testInfo) => {
		const url = await deckWithCard(ana.page);
		const bruno = await join('Bruno');

		await bruno.page.goto(url);

		const message = await text(bruno.page.getByRole('heading', { name: 'Baralho não encontrado' }));
		await expect(bruno.page.getByText('Úmero')).toHaveCount(0);
		await evidence(bruno.page, testInfo, { message });
	});

	test('CT27 edits a flashcard', async ({ ana }, testInfo) => {
		const url = await deckWithCard(ana.page);
		await ana.page.goto(url);
		await showFlashcards(ana.page);
		await ana.page.getByRole('link', { name: 'Editar flashcard' }).click();
		await ana.page.getByLabel(BACK).fill('Úmero, o osso longo do braço');
		await ana.page.getByRole('button', { name: 'Salvar alterações' }).click();

		await expect(ana.page.getByRole('heading', { name: 'Anatomia' })).toBeVisible();
		await showFlashcards(ana.page);
		await expect(ana.page.getByText('Úmero, o osso longo do braço')).toBeVisible();
		await evidence(ana.page, testInfo);
	});

	test('CT28 refuses a blank front when editing a flashcard', async ({ ana }, testInfo) => {
		const url = await deckWithCard(ana.page);
		await ana.page.goto(url);
		await showFlashcards(ana.page);
		await ana.page.getByRole('link', { name: 'Editar flashcard' }).click();
		await ana.page.getByLabel(FRONT).fill('');
		await ana.page.getByRole('button', { name: 'Salvar alterações' }).click();

		await expect(ana.page.getByText('Escreva a frente do flashcard.')).toBeVisible();
		await evidence(ana.page, testInfo, { message: 'Escreva a frente do flashcard.' });
		await ana.page.goto(url);
		await showFlashcards(ana.page);
		await expect(ana.page.getByText('Qual é o osso do braço?')).toBeVisible();
	});

	test('CT29 deletes a flashcard after confirmation', async ({ ana }, testInfo) => {
		const url = await deckWithCard(ana.page);
		await ana.page.goto(url);
		await showFlashcards(ana.page);
		await ana.page.getByRole('button', { name: 'Excluir flashcard' }).click();
		await ana.page.getByRole('alertdialog').getByRole('button', { name: 'Excluir flashcard' }).click();

		await expect(ana.page.getByText(/Este baralho ainda não tem flashcards/)).toBeVisible();
		await evidence(ana.page, testInfo);
	});

	test('CT30 keeps the flashcard when the deletion is cancelled', async ({ ana }, testInfo) => {
		const url = await deckWithCard(ana.page);
		await ana.page.goto(url);
		await showFlashcards(ana.page);
		await ana.page.getByRole('button', { name: 'Excluir flashcard' }).click();
		await ana.page.getByRole('alertdialog').getByRole('button', { name: 'Cancelar' }).click();

		await expect(ana.page.getByRole('alertdialog')).toBeHidden();
		await expect(ana.page.getByText('Qual é o osso do braço?')).toBeVisible();
		await evidence(ana.page, testInfo);
	});
});

test.describe('discovery', () => {
	async function search(page: Page, term: string): Promise<void> {
		await menu(page, 'Explorar').click();
		await page.getByLabel('Pesquisar baralhos públicos').fill(term);
		await page.getByLabel('Pesquisar baralhos públicos').press('Enter');
	}

	test('CT31 finds a public deck by name', async ({ ana, join }, testInfo) => {
		const name = `Biologia ${ana.username.slice(-6)}`;
		await createDeck(ana.page, name, 'Público');
		const bruno = await join('Bruno');

		await search(bruno.page, name);

		await expect(bruno.page.getByRole('list', { name: 'Baralhos públicos' }).getByRole('link', { name })).toBeVisible();
		await evidence(bruno.page, testInfo, { deck: name });
	});

	test('CT32 says when no public deck matches', async ({ ana }, testInfo) => {
		await search(ana.page, 'xyzxyz');

		const message = await text(ana.page.getByText('Nenhum baralho público encontrado para "xyzxyz".'));
		await evidence(ana.page, testInfo, { message });
	});

	test('CT33 joins a public deck without approval', async ({ ana, join }, testInfo) => {
		const url = await deckWithCard(ana.page, 'Público');
		const bruno = await join('Bruno');

		await joinDeck(bruno.page, url);

		await menu(bruno.page, 'Início').click();
		const deck = bruno.page.getByRole('list', { name: 'Seus baralhos' }).getByRole('article');
		await expect(deck.getByText('Leitor')).toBeVisible();
		await evidence(bruno.page, testInfo);
	});

	test('CT34 does not offer to join the same deck twice', async ({ ana, join }, testInfo) => {
		const url = await deckWithCard(ana.page, 'Público');
		const bruno = await join('Bruno');
		await joinDeck(bruno.page, url);

		await bruno.page.reload();

		await expect(bruno.page.getByText('Você participa como Leitor')).toBeVisible();
		await expect(bruno.page.getByRole('button', { name: 'Participar' })).toHaveCount(0);
		await evidence(bruno.page, testInfo);
	});
});

test.describe('review and ranking', () => {
	test('CT35 reviews and grades the flashcards', async ({ ana }, testInfo) => {
		const url = await deckWithCard(ana.page);
		await ana.page.goto(url);
		await addFlashcard(ana.page, 'Qual osso protege o cérebro?', 'Crânio');
		await ana.page.getByRole('link', { name: 'Estudar' }).click();

		await ana.page.getByRole('button', { name: 'Mostrar resposta' }).click();
		for (const grade of [/Não lembro/, /Difícil/, /Bom/, /Fácil/]) {
			await expect(ana.page.getByRole('button', { name: grade })).toBeVisible();
		}
		await ana.page.getByRole('button', { name: /Bom/ }).click();
		await expect(ana.page.getByText(/Flashcard 2 de 2/)).toBeVisible();
		await ana.page.getByRole('button', { name: 'Mostrar resposta' }).click();
		await ana.page.getByRole('button', { name: /Fácil/ }).click();

		const message = await text(ana.page.getByRole('heading', { name: 'Sessão concluída' }));
		await evidence(ana.page, testInfo, { message });
	});

	test('CT36 requires joining the deck before studying', async ({ ana, join }, testInfo) => {
		const url = await deckWithCard(ana.page, 'Público');
		const bruno = await join('Bruno');

		await bruno.page.goto(`${url}/study`);

		const message = await text(bruno.page.getByRole('heading', { name: 'Participe para estudar' }));
		await expect(bruno.page.getByRole('button', { name: 'Mostrar resposta' })).toHaveCount(0);
		await evidence(bruno.page, testInfo, { message });
	});

	test('CT37 shows the ranking to participants', async ({ ana, join }, testInfo) => {
		const url = await deckWithCard(ana.page, 'Público');
		const bruno = await join('Bruno');
		await joinDeck(bruno.page, url);
		await bruno.page.getByRole('link', { name: 'Estudar' }).click();
		await studyOneCard(bruno.page);

		await bruno.page.goto(url);

		const entries = bruno.page.getByRole('list', { name: 'Ranking do baralho' }).getByRole('listitem');
		await expect(entries).toHaveCount(2);
		await expect(entries.first()).toContainText(`@${bruno.username}`);
		await expect(entries.first()).toContainText('1 flashcard revisado');
		await expect(entries.last()).toContainText(`@${ana.username}`);
		await entries.first().scrollIntoViewIfNeeded();
		await evidence(bruno.page, testInfo);
	});

	test('CT38 hides the ranking from non-participants', async ({ ana, join }, testInfo) => {
		const url = await deckWithCard(ana.page, 'Público');
		const bruno = await join('Bruno');

		await bruno.page.goto(url);

		await expect(bruno.page.getByRole('button', { name: 'Participar' })).toBeVisible();
		await expect(bruno.page.getByRole('list', { name: 'Ranking do baralho' })).toHaveCount(0);
		await evidence(bruno.page, testInfo);
	});
});

test.describe('collaboration', () => {
	test('CT39 invites a user by username', async ({ ana, join }, testInfo) => {
		await deckWithCard(ana.page);
		const bruno = await join('Bruno');

		await invite(ana.page, bruno, 'Editor');

		await expect(ana.page.getByRole('list', { name: 'Convites pendentes' })).toContainText(bruno.name);
		const message = await text(ana.page.getByText(/Convite enviado para/));
		await ana.page.getByRole('list', { name: 'Convites pendentes' }).scrollIntoViewIfNeeded();
		await evidence(ana.page, testInfo, { message });
	});

	test('CT40 says when the invited username does not exist', async ({ ana }, testInfo) => {
		await deckWithCard(ana.page);
		const dialog = await openInviteDialog(ana.page);

		await searchUser(ana.page, dialog, 'ninguem.aqui');

		const message = await text(dialog.getByText('Nenhum usuário encontrado.'));
		await expect(dialog.getByRole('button', { name: 'Convidar' })).toHaveCount(0);
		await evidence(ana.page, testInfo, { message });
	});

	test('CT41 accepts an invitation', async ({ ana, join }, testInfo) => {
		const { bruno } = await invitedMember(ana, join, 'Editor');

		await menu(bruno.page, 'Início').click();

		const deck = bruno.page.getByRole('list', { name: 'Seus baralhos' }).getByRole('article');
		await expect(deck.getByText('Editor')).toBeVisible();
		await evidence(bruno.page, testInfo);
	});

	test('CT42 declines an invitation', async ({ ana, join }, testInfo) => {
		await deckWithCard(ana.page);
		const bruno = await join('Bruno');
		await invite(ana.page, bruno, 'Leitor');
		await bruno.page.goto('/invitations');

		await bruno.page.getByRole('button', { name: 'Recusar' }).click();

		const message = await text(bruno.page.getByText('Você não tem convites pendentes.'));
		await evidence(bruno.page, testInfo, { message });
		await menu(bruno.page, 'Início').click();
		await expect(bruno.page.getByRole('heading', { name: 'Seus baralhos aparecerão aqui' })).toBeVisible();
	});

	test('CT43 removes a participant after confirmation', async ({ ana, join }, testInfo) => {
		const { bruno, url } = await invitedMember(ana, join, 'Leitor');
		await ana.page.goto(url);

		await ana.page.getByRole('link', { name: 'Gerenciar' }).click();
		await ana.page.getByRole('button', { name: `Remover ${bruno.name}` }).click();
		await ana.page.getByRole('alertdialog').getByRole('button', { name: 'Remover' }).click();

		const alone = ana.page.getByText('Apenas você');
		await expect(alone).toBeVisible();
		await alone.scrollIntoViewIfNeeded();
		await evidence(ana.page, testInfo);
		await bruno.page.goto(url);
		await expect(bruno.page.getByRole('heading', { name: 'Baralho não encontrado' })).toBeVisible();
	});

	test('CT44 does not let a non-owner manage participants', async ({ ana, join }, testInfo) => {
		const { bruno } = await invitedMember(ana, join, 'Editor');

		await expect(bruno.page.getByRole('button', { name: 'Adicionar participante' })).toHaveCount(0);
		await expect(bruno.page.getByRole('button', { name: /^Remover / })).toHaveCount(0);
		await evidence(bruno.page, testInfo);
	});

	test('CT45 leaves a deck after confirmation', async ({ ana, join }, testInfo) => {
		const { bruno } = await invitedMember(ana, join, 'Leitor');

		await bruno.page.getByRole('button', { name: 'Sair do baralho' }).click();
		await bruno.page.getByRole('alertdialog').getByRole('button', { name: 'Sair do baralho' }).click();

		await expect(bruno.page.getByRole('heading', { name: 'Seus baralhos aparecerão aqui' })).toBeVisible();
		await evidence(bruno.page, testInfo);
	});

	test('CT46 does not let the owner leave the deck', async ({ ana }, testInfo) => {
		await createDeck(ana.page, 'Anatomia');

		await expect(ana.page.getByRole('button', { name: 'Excluir', exact: true })).toBeVisible();
		await expect(ana.page.getByRole('button', { name: 'Sair do baralho' })).toHaveCount(0);
		await evidence(ana.page, testInfo);
	});
});

test.describe('friends', () => {
	test('CT47 sends a friend request by username', async ({ ana, join }, testInfo) => {
		const bruno = await join('Bruno');

		await sendFriendRequest(ana, bruno);

		await expect(ana.page.getByRole('list', { name: 'Pedidos enviados' })).toContainText(bruno.name);
		const message = await text(ana.page.getByText(/Pedido de amizade enviado para/));
		await evidence(ana.page, testInfo, { message });
	});

	test('CT48 does not let users befriend themselves', async ({ ana }, testInfo) => {
		await ana.page.goto('/friends');

		await searchUser(ana.page, ana.page, ana.username);

		const message = await text(ana.page.getByText('Este é você'));
		await expect(ana.page.getByRole('button', { name: 'Enviar pedido' })).toHaveCount(0);
		await evidence(ana.page, testInfo, { message });
	});

	test('CT49 accepts a friend request', async ({ ana, join }, testInfo) => {
		const bruno = await join('Bruno');

		await befriend(ana, bruno);

		await expect(bruno.page.getByRole('list', { name: 'Seus amigos' })).toContainText(ana.name);
		await evidence(bruno.page, testInfo);
		await ana.page.reload();
		await expect(ana.page.getByRole('list', { name: 'Seus amigos' })).toContainText(bruno.name);
	});

	test('CT50 declines a friend request', async ({ ana, join }, testInfo) => {
		const bruno = await join('Bruno');
		await sendFriendRequest(ana, bruno);
		await bruno.page.goto('/friends');

		await bruno.page.getByRole('button', { name: /Recusar pedido de/ }).click();

		await expect(bruno.page.getByText('Nenhum pedido recebido.')).toBeVisible();
		await expect(bruno.page.getByText('Você ainda não tem amigos adicionados.')).toBeVisible();
		await evidence(bruno.page, testInfo);
	});

	test('CT51 shows what a friend reviewed without naming the deck', async ({ ana, join }, testInfo) => {
		const bruno = await join('Bruno');
		await befriend(ana, bruno);
		await deckWithCard(bruno.page, 'Privado', 'Segredo do Bruno');
		await bruno.page.getByRole('link', { name: 'Estudar' }).click();
		await studyOneCard(bruno.page);

		await ana.page.goto('/');

		const activity = ana.page.getByRole('list', { name: 'Atividade dos amigos' }).getByRole('listitem');
		await expect(activity).toContainText(`@${bruno.username} revisou 1 flashcard`);
		await expect(activity).toContainText('Hoje');
		await expect(ana.page.getByText('Segredo do Bruno')).toHaveCount(0);
		await evidence(ana.page, testInfo, { message: await text(activity) });
	});

	test('CT52 does not show the activity of people who are not friends', async ({ ana, join }, testInfo) => {
		const bruno = await join('Bruno');
		await deckWithCard(bruno.page);
		await bruno.page.getByRole('link', { name: 'Estudar' }).click();
		await studyOneCard(bruno.page);

		await ana.page.goto('/');

		const message = await text(ana.page.getByText('Nenhuma atividade recente.'));
		await expect(ana.page.getByText(bruno.name)).toHaveCount(0);
		await evidence(ana.page, testInfo, { message });
	});
});
