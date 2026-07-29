export async function submitContact(payload: {
  name: string;
  email: string;
  phone: string | null;
  wedding_date: string | null;
  guests: number | null;
  message: string;
}) {
  const res = await fetch('/api/contact', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    return { error: data.error || 'Erreur serveur' };
  }
  return { error: null };
}
