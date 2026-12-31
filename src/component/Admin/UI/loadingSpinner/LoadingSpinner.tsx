import classes from './LoadingSpinner.module.scss';

interface LoadingSpinnerProps {
  size?: 'small' | 'medium' | 'large';
  alt?: string;
}

export default function LoadingSpinner({ size = 'medium', alt = 'Memuat DGS Store' }: LoadingSpinnerProps) {
  return (
    <span className={classes.spinner} data-size={size} role="status" aria-label={alt}>
      <span className="dgs-emblem" aria-hidden="true" />
      <span className="dgs-progress" aria-hidden="true" />
    </span>
  );
}
