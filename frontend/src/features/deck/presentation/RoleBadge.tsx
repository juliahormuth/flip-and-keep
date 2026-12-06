import { EyeIcon, PencilIcon, StarIcon } from '../../../shared/ui/icons';
import type { DeckRole } from '../domain/Deck';
import { roleLabels } from './deckMessages';
import styles from './RoleBadge.module.css';

const roleIcons = { OWNER: StarIcon, EDITOR: PencilIcon, READER: EyeIcon };

export function RoleBadge({ role, mine = true }: { role: DeckRole; mine?: boolean }) {
	const Icon = roleIcons[role];
	return (
		<span className={styles.badge}>
			<Icon size={14} />
			{mine && <span className={styles.srOnly}>Você participa como </span>}
			{roleLabels[role]}
		</span>
	);
}
