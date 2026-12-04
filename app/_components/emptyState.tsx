import Link from "next/link";

interface EmptyStateProps {
  title: string;
  description?: string;
  linkHref?: string;
  linkText?: string;
}

export default function EmptyState({ title, description, linkHref, linkText }: EmptyStateProps) {
  return (
    <div className="empty-state">
      <h3>{title}</h3>
      {description && <p>{description}</p>}
      {linkHref && linkText && (
        <Link href={linkHref} className="btn">{linkText}</Link>
      )}
    </div>
  );
}
