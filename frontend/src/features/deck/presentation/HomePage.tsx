import { useState } from 'react';
import { Alert } from '../../../shared/ui/Alert';
import { Button } from '../../../shared/ui/Button';
import { ButtonLink } from '../../../shared/ui/ButtonLink';
import { FlameIcon } from '../../../shared/ui/icons';
import { useProfile } from '../../profile/presentation/profileQueries';
import { FriendActivityFeed } from '../../friendship/presentation/FriendActivityFeed';
import { filterDecks } from '../domain/deckFilter';
import type { DeckFilter } from '../domain/deckFilter';
import { DeckCard } from './DeckCard';
import { useMyDecks } from './deckQueries';
import styles from './HomePage.module.css';

const filters: { value: DeckFilter; label: string }[] = [
	{ value: 'ALL', label: 'Todos' },
	{ value: 'OWNED', label: 'Criados por mim' },
	{ value: 'SHARED', label: 'Compartilhados comigo' },
];

export function HomePage() {
	const { data: decks, isPending, isError, refetch } = useMyDecks();
	const { data: profile } = useProfile();
	const streakDays = profile?.streakDays ?? 0;
	const [filter, setFilter] = useState<DeckFilter>('ALL');
	const visibleDecks = decks ? filterDecks(decks, filter) : [];

	return (
		<div className={styles.page}>
			<header>
				<div className={styles.titleRow}>
					<h1 className={styles.title}>Início</h1>
					{streakDays > 0 && (
						<span className={styles.streak} role="status" aria-label={`${streakDays} ${streakDays === 1 ? 'dia seguido' : 'dias seguidos'}`}>
							<FlameIcon size={18} />
							{streakDays}
						</span>
					)}
				</div>
				<p className={styles.subtitle}>
					{decks && decks.length > 0
						? `${visibleDecks.length} ${visibleDecks.length === 1 ? 'baralho' : 'baralhos'}`
						: 'Seus baralhos de estudo.'}
				</p>
			</header>
			{isPending && <p role="status">Carregando seus baralhos...</p>}
			{isError && (
				<div className={styles.error}>
					<Alert>Não foi possível carregar seus baralhos.</Alert>
					<Button type="button" variant="ghost" onClick={() => void refetch()}>
						Tentar novamente
					</Button>
				</div>
			)}
			{decks && decks.length === 0 && (
				<section className={styles.empty} aria-labelledby="decks-empty-title">
					<img className={styles.emptyLogo} src="/logo.png" alt="" />
					<h2 id="decks-empty-title" className={styles.emptyTitle}>
						Seus baralhos aparecerão aqui
					</h2>
					<p className={styles.emptyText}>Crie um baralho para começar a estudar.</p>
					<ButtonLink to="/decks/new">Criar baralho</ButtonLink>
				</section>
			)}
			{decks && decks.length > 0 && (
				<div className={styles.filters} role="group" aria-label="Filtrar baralhos">
					{filters.map((option) => (
						<button
							key={option.value}
							type="button"
							className={[styles.filter, filter === option.value ? styles.filterActive : ''].filter(Boolean).join(' ')}
							aria-pressed={filter === option.value}
							onClick={() => setFilter(option.value)}
						>
							{option.label}
						</button>
					))}
				</div>
			)}
			{decks && decks.length > 0 && visibleDecks.length === 0 && <p className={styles.noMatch}>Nenhum baralho nesta categoria.</p>}
			{visibleDecks.length > 0 && (
				<ul className={styles.grid} aria-label="Seus baralhos">
					{visibleDecks.map((deck) => (
						<li key={deck.id}>
							<DeckCard deck={deck} />
						</li>
					))}
				</ul>
			)}
			<FriendActivityFeed />
		</div>
	);
}
