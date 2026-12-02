export default function PageHeader({ label, title, children }) {
  return (
    <header className="page-header">
      <div className="container">
        {label && <span className="label">{label}</span>}
        <h1 className="h1">{title}</h1>
        {children}
      </div>
    </header>
  );
}
