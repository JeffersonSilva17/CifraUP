type StatusCardProps = {
  title: string;
  body: string;
};

export function StatusCard({ body, title }: StatusCardProps) {
  return (
    <article className="status-card">
      <h2>{title}</h2>
      <p>{body}</p>
    </article>
  );
}
