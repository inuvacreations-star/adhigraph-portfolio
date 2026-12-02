export function slugify(text = '') {
  return text
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[^\w\s-]/g, '')
    .trim()
    .replace(/[\s_]+/g, '-')
    .replace(/-+/g, '-')
    .slice(0, 80);
}

export function formatDate(value) {
  if (!value) return '';
  const d = new Date(value.length === 10 ? `${value}T00:00:00` : value);
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
}

export function errorMessage(err) {
  if (!err) return 'Something went wrong.';
  if (err.code === '23505') return 'That name or URL slug is already in use. Choose a different one.';
  if (err.code === '42501') return 'You do not have permission to do that. Check that this account is listed in admin_users.';
  return err.message || 'Something went wrong.';
}
