import { useState } from 'react';
import { useParams } from 'react-router';
import { Alert } from '../../../shared/ui/Alert';
import { Avatar } from '../../../shared/ui/Avatar';
import { BackLink } from '../../../shared/ui/BackLink';
import { Button } from '../../../shared/ui/Button';
import { ButtonLink } from '../../../shared/ui/ButtonLink';
import { ConfirmDialog } from '../../../shared/ui/ConfirmDialog';
import { EyeIcon, PencilIcon } from '../../../shared/ui/icons';
import type { FoundUser } from '../../friendship/domain/Friendship';
import { UserSearch } from '../../friendship/presentation/UserSearch';
import type { InvitableRole } from '../../invitation/domain/Invitation';
import { inviteSentMessage, messageForCancelInvitationError, messageForInviteError } from '../../invitation/presentation/invitationMessages';
import { useCancelInvitation, useDeckInvitations, useInviteToDeck } from '../../invitation/presentation/invitationQueries';
import { useProfile } from '../../profile/presentation/profileQueries';
import type { DeckMember } from '../domain/Deck';
import styles from './DeckParticipantsPage.module.css';
import { messageForRemoveMemberError, roleDescriptions, roleLabels } from './deckMessages';
import { useDeck, useDeckMembers, useRemoveDeckMember } from './deckQueries';
import { RoleBadge } from './RoleBadge';

const invitableRoles: { value: InvitableRole; icon: typeof EyeIcon }[] = [
	{ value: 'EDITOR', icon: PencilIcon },
	{ value: 'READER', icon: EyeIcon },
];

export function DeckParticipantsPage() {
	const { id = '' } = useParams();
	const { data: deck, isPending, isError } = useDeck(id);
	const profile = useProfile();
	const isOwner = deck?.ownedByMe === true;
	const members = useDeckMembers(id, isOwner);
	const invitations = useDeckInvitations(id);
	const invite = useInviteToDeck();
	const cancelInvitation = useCancelInvitation(id);
	const removeMember = useRemoveDeckMember(id);
	const [role, setRole] = useState<InvitableRole>('READER');
	const [sentTo, setSentTo] = useState<string | null>(null);
	const [toRemove, setToRemove] = useState<DeckMember | null>(null);

	if (isPending) {
		return <p role="status">Carregando...</p>;
	}
	if (isError || !deck) {
		return (
			<div className={styles.blocked}>
				<h1 className={styles.title}>Baralho não encontrado</h1>
				<p>Esse baralho não existe ou você não tem acesso a ele.</p>
				<ButtonLink to="/">Voltar ao início</ButtonLink>
			</div>
		);
	}
	if (!isOwner) {
		return (
			<div className={styles.blocked}>
				<h1 className={styles.title}>Participantes</h1>
				<p>Só o dono do baralho pode convidar e remover participantes.</p>
				<ButtonLink to={`/decks/${deck.id}`}>Voltar ao baralho</ButtonLink>
			</div>
		);
	}

	const inviteUser = (user: FoundUser) => {
		setSentTo(null);
		invite.mutate(
			{ deckId: deck.id, username: user.username, role },
			{ onSuccess: () => setSentTo(user.name) },
		);
	};

	const invitationControls = (user: FoundUser) => {
		if (user.relation === 'SELF') {
			return <span className={styles.note}>Este é você</span>;
		}
		if (members.data?.some((member) => member.userId === user.userId && member.role === role)) {
			return <span className={styles.note}>Já participa como {roleLabels[role]}</span>;
		}
		return (
			<Button type="button" loading={invite.isPending} onClick={() => inviteUser(user)}>
				Convidar
			</Button>
		);
	};

	const closeRemoveDialog = () => {
		if (!removeMember.isPending) {
			removeMember.reset();
			setToRemove(null);
		}
	};

	const count = (members.data?.length ?? 0) + 1;

	return (
		<section className={styles.page}>
			<BackLink to={`/decks/${deck.id}`}>{deck.name}</BackLink>
			<header className={styles.header}>
				<div>
					<h1 className={styles.title}>Convidar participantes</h1>
					<p className={styles.subtitle}>Convide pessoas para estudar com você e escolha o que cada uma pode fazer no baralho.</p>
				</div>
				<ButtonLink to={`/decks/${deck.id}`}>Concluir</ButtonLink>
			</header>
			<div className={styles.columns}>
				<div className={styles.column}>
					<section className={styles.card} aria-labelledby="add-title">
						<h2 id="add-title" className={styles.cardTitle}>
							Adicionar pessoa
						</h2>
						{invite.isError && <Alert>{messageForInviteError(invite.error)}</Alert>}
						{sentTo && (
							<p role="status" className={styles.note}>
								{inviteSentMessage(sentTo)}
							</p>
						)}
						<fieldset className={styles.roles}>
							<legend className={styles.legend}>Convidar como</legend>
							{invitableRoles.map(({ value, icon: Icon }) => (
								<label key={value} className={[styles.roleOption, role === value ? styles.roleActive : ''].filter(Boolean).join(' ')}>
									<input
										type="radio"
										name="role"
										className={styles.radio}
										checked={role === value}
										onChange={() => {
											setRole(value);
											invite.reset();
											setSentTo(null);
										}}
									/>
									<Icon size={16} />
									{roleLabels[value]}
								</label>
							))}
						</fieldset>
						<UserSearch label="Nome de usuário">{invitationControls}</UserSearch>
						<ul className={styles.explanations} aria-label="O que cada papel pode fazer">
							{invitableRoles.map(({ value, icon: Icon }) => (
								<li key={value} className={styles.explanation}>
									<span className={styles.explanationTitle}>
										<Icon size={16} />
										{roleLabels[value]}
									</span>
									<span>{roleDescriptions[value]}</span>
								</li>
							))}
						</ul>
					</section>
					{cancelInvitation.isError && <Alert>{messageForCancelInvitationError(cancelInvitation.error)}</Alert>}
					{invitations.isError && <Alert>Não foi possível carregar os convites.</Alert>}
					{invitations.data && invitations.data.length > 0 && (
						<section className={styles.card} aria-labelledby="pending-title">
							<h2 id="pending-title" className={styles.cardTitle}>
								Convites pendentes
							</h2>
							<ul className={styles.list} aria-label="Convites pendentes">
								{invitations.data.map((invitation) => (
									<li key={invitation.id} className={styles.row}>
										<span className={styles.who}>
											<span className={styles.name}>{invitation.inviteeName}</span>
										</span>
										<RoleBadge role={invitation.role} mine={false} />
										<Button
											type="button"
											variant="ghost"
											aria-label={`Cancelar convite de ${invitation.inviteeName}`}
											disabled={cancelInvitation.isPending}
											onClick={() => cancelInvitation.mutate(invitation.id)}
										>
											Cancelar
										</Button>
									</li>
								))}
							</ul>
						</section>
					)}
				</div>
				<section className={styles.card} aria-labelledby="members-title">
					<h2 id="members-title" className={styles.cardTitle}>
						Participantes ({count})
					</h2>
					{members.isError && <Alert>Não foi possível carregar os participantes.</Alert>}
					<ul className={styles.list} aria-label="Participantes">
						{profile.data && (
							<li className={styles.row}>
								<Avatar avatar={profile.data.avatar} size={40} />
								<span className={styles.who}>
									<span className={styles.name}>{profile.data.name} (você)</span>
									<span className={styles.username}>@{profile.data.username}</span>
								</span>
								<RoleBadge role="OWNER" mine={false} />
							</li>
						)}
						{members.data?.map((member) => (
							<li key={member.userId} className={styles.row}>
								<Avatar avatar={member.avatar} size={40} />
								<span className={styles.who}>
									<span className={styles.name}>{member.name}</span>
									<span className={styles.username}>@{member.username}</span>
								</span>
								<RoleBadge role={member.role} mine={false} />
								<Button type="button" variant="ghost" aria-label={`Remover ${member.name}`} onClick={() => setToRemove(member)}>
									Remover
								</Button>
							</li>
						))}
					</ul>
					{members.data && members.data.length === 0 && <p className={styles.empty}>Apenas você</p>}
				</section>
			</div>
			<ConfirmDialog
				open={toRemove !== null}
				title="Remover participante?"
				description={toRemove ? `${toRemove.name} perde o acesso a este baralho. Você pode convidar a pessoa de novo depois.` : ''}
				confirmLabel="Remover"
				pending={removeMember.isPending}
				error={removeMember.isError ? messageForRemoveMemberError(removeMember.error) : undefined}
				onConfirm={() => toRemove && removeMember.mutate(toRemove.userId, { onSuccess: closeRemoveDialog })}
				onCancel={closeRemoveDialog}
			/>
		</section>
	);
}
