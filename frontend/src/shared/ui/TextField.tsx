import { useId } from 'react';
import type { InputHTMLAttributes, ReactNode, Ref } from 'react';
import { InfoIcon } from './icons';
import styles from './TextField.module.css';

interface TextFieldProps extends InputHTMLAttributes<HTMLInputElement> {
	label: string;
	error?: string;
	trailing?: ReactNode;
	help?: ReactNode;
	ref?: Ref<HTMLInputElement>;
}

export function TextField({ label, error, trailing, help, id, className, ...rest }: TextFieldProps) {
	const generatedId = useId();
	const inputId = id ?? generatedId;
	const errorId = `${inputId}-error`;
	const helpId = `${inputId}-help`;
	const describedBy = [help ? helpId : '', error ? errorId : ''].filter(Boolean).join(' ');
	return (
		<div className={styles.field}>
			<div className={styles.labelRow}>
				<label htmlFor={inputId} className={styles.label}>
					{label}
				</label>
				{help && (
					<div className={styles.helpArea}>
						{/* Safari does not focus a button on tap, and the tooltip opens on focus. */}
						<button
							type="button"
							className={styles.helpToggle}
							aria-label="Ver regras"
							aria-describedby={helpId}
							onClick={(event) => event.currentTarget.focus()}
						>
							<InfoIcon size={18} />
						</button>
						<div role="tooltip" id={helpId} className={styles.help}>
							{help}
						</div>
					</div>
				)}
			</div>
			<div className={styles.control}>
				<input
					{...rest}
					id={inputId}
					className={[styles.input, error ? styles.invalid : '', className ?? ''].filter(Boolean).join(' ')}
					aria-invalid={error ? true : undefined}
					aria-describedby={describedBy || undefined}
				/>
				{trailing}
			</div>
			{error && (
				<span id={errorId} className={styles.error}>
					{error}
				</span>
			)}
		</div>
	);
}
