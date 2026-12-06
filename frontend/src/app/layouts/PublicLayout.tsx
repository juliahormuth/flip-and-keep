import { Outlet } from 'react-router';
import styles from './PublicLayout.module.css';

function ForgettingCurve() {
	return (
		<svg className={styles.curve} viewBox="0 0 496 220" aria-hidden="true" focusable="false">
			<path d="M28 24 V196 H476" fill="none" stroke="#82a1bc" strokeWidth="1.5" />
			<path d="M30 34 C70 140 120 178 470 186" fill="none" stroke="#82a1bc" strokeWidth="2" strokeDasharray="6 6" />
			<path
				d="M30 34 C55 110 90 136 140 142 L140 34 C175 92 205 108 260 112 L260 34 C300 70 340 80 400 82 L400 34 C425 52 450 56 470 57"
				fill="none"
				stroke="#6aafe8"
				strokeWidth="3"
			/>
			<g fill="#fff">
				<circle cx="140" cy="34" r="5" />
				<circle cx="260" cy="34" r="5" />
				<circle cx="400" cy="34" r="5" />
			</g>
		</svg>
	);
}

export function PublicLayout() {
	return (
		<div className={styles.page}>
			<aside className={styles.brand}>
				<div className={styles.identity}>
					<img className={styles.logo} src="/logo.png" alt="" />
					<span className={styles.name}>Flip&amp;Keep</span>
				</div>
				<p className={styles.tagline}>Revise antes de esquecer.</p>
				<p className={styles.description}>
					Crie baralhos de flashcards, revise no momento certo com repetição espaçada e acompanhe sua evolução
					junto com seus amigos.
				</p>
				<ForgettingCurve />
				<p className={styles.caption}>
					Cada revisão (●) reforça a memória e deixa o esquecimento mais lento. Sem revisar <span className={styles.nowrap}>(- -)</span>, a maior parte
					do conteúdo se perde em poucos dias.
				</p>
			</aside>
			<main className={styles.content}>
				<Outlet />
			</main>
		</div>
	);
}
