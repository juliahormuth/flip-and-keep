import { useState } from 'react';
import { Link } from 'react-router';
import { Alert } from '../../../shared/ui/Alert';
import { Avatar } from '../../../shared/ui/Avatar';
import { Button } from '../../../shared/ui/Button';
import { Dialog } from '../../../shared/ui/Dialog';
import { UsersIcon } from '../../../shared/ui/icons';
import { useDeckRanking } from './reviewQueries';
import styles from './DeckRanking.module.css';

interface DeckRankingProps {
	deckId: string;
	manageTo?: string;
}

export function DeckRanking({ deckId, manageTo }: DeckRankingProps) {
	const [listing, setListing] = useState(false);
	const { data: ranking, isPending, isError } = useDeckRanking(deckId);

	return (
		<div className={styles.column}>
			<section className={styles.card} aria-labelledby="ranking-title">
				<h2 id="ranking-title" className={styles.title}>
					Ranking de revisões
				</h2>
				<p className={styles.subtitle}>Quem mais revisou este baralho</p>
				{isPending && <p role="status">Carregando ranking...</p>}
				{isError && <Alert>Não foi possível carregar o ranking.</Alert>}
				{ranking && (
					<ol className={styles.list} aria-label="Ranking do baralho">
						{ranking.map((entry) => (
							<li key={entry.userId} className={[styles.row, entry.me ? styles.me : ''].filter(Boolean).join(' ')}>
								<span className={styles.position}>{entry.position}</span>
								<Avatar avatar={entry.avatar} size={40} />
								<span className={styles.name}>
									@{entry.username}
									{entry.me ? ' (você)' : ''}
								</span>
								<span className={styles.count}>
									<strong>{entry.reviewedFlashcards}</strong>{' '}
									<span className={styles.label}>
										{entry.reviewedFlashcards === 1 ? 'flashcard revisado' : 'flashcards revisados'}
									</span>
								</span>
							</li>
						))}
					</ol>
				)}
			</section>
			<section className={styles.card} aria-labelledby="participants-title">
				<div className={styles.cardHeader}>
					<h2 id="participants-title" className={styles.title}>
						Participantes
					</h2>
					{manageTo ? (
						<Link to={manageTo} className={styles.manage}>
							Gerenciar
						</Link>
					) : (
						<button type="button" className={styles.manage} onClick={() => setListing(true)}>
							Exibir todos
						</button>
					)}
				</div>
				<ul className={styles.avatars} aria-label="Participantes do baralho">
					{ranking?.map((entry) => (
						<li key={entry.userId} title={`@${entry.username}`}>
							<Avatar avatar={entry.avatar} size={40} />
						</li>
					))}
				</ul>
			</section>
			{ranking && (
				<Dialog
					open={listing}
					variant="form"
					icon={<UsersIcon size={28} />}
					title="Participantes"
					description="Todas as pessoas que participam deste baralho."
					onCancel={() => setListing(false)}
				>
					<ul className={styles.everyone}>
						{ranking.map((entry) => (
							<li key={entry.userId} className={styles.person}>
								<Avatar avatar={entry.avatar} size={36} />
								<span>@{entry.username}</span>
							</li>
						))}
					</ul>
					<Button type="button" variant="ghost" fullWidth onClick={() => setListing(false)}>
						Fechar
					</Button>
				</Dialog>
			)}
		</div>
	);
}
