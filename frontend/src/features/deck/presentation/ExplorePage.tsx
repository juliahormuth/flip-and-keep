import { useState } from 'react';
import type { FormEvent } from 'react';
import { Alert } from '../../../shared/ui/Alert';
import { Button } from '../../../shared/ui/Button';
import { SearchIcon } from '../../../shared/ui/icons';
import { DeckCard } from './DeckCard';
import { useSearchPublicDecks } from './deckQueries';
import styles from './ExplorePage.module.css';

export function ExplorePage() {
	const [typed, setTyped] = useState('');
	const [term, setTerm] = useState('');
	const { data: decks, isPending, isError, refetch } = useSearchPublicDecks(term);

	const search = (event: FormEvent) => {
		event.preventDefault();
		setTerm(typed.trim());
	};

	return (
		<div className={styles.page}>
			<header>
				<h1 className={styles.title}>Explorar</h1>
				<p className={styles.subtitle}>
					{term ? `Baralhos públicos com "${term}".` : 'Encontre baralhos públicos criados pela comunidade e revise quando quiser.'}
				</p>
			</header>
			<form role="search" className={styles.search} onSubmit={search}>
				<SearchIcon size={20} />
				<input
					type="search"
					aria-label="Pesquisar baralhos públicos"
					className={styles.input}
					placeholder="Nome ou descrição"
					maxLength={100}
					value={typed}
					onChange={(event) => setTyped(event.target.value)}
				/>
				<button type="submit" className={styles.submit}>
					Pesquisar
				</button>
			</form>
			{isPending && <p role="status">Pesquisando...</p>}
			{isError && (
				<div className={styles.error}>
					<Alert>Não foi possível pesquisar os baralhos.</Alert>
					<Button type="button" variant="ghost" onClick={() => void refetch()}>
						Tentar novamente
					</Button>
				</div>
			)}
			{decks && decks.length === 0 && (
				<p className={styles.empty}>
					{term ? `Nenhum baralho público encontrado para "${term}".` : 'Ainda não há baralhos públicos de outras pessoas.'}
				</p>
			)}
			{decks && decks.length > 0 && (
				<ul className={styles.grid} aria-label="Baralhos públicos">
					{decks.map((deck) => (
						<li key={deck.id}>
							<DeckCard deck={deck} />
						</li>
					))}
				</ul>
			)}
		</div>
	);
}
