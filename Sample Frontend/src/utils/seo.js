const DEFAULT_TITLE = 'GYMVERSE — Pick Your Gym. Walk In.';
const DEFAULT_DESCRIPTION =
  'Explore 8 local fitness clubs in an immersive 3D gym world. Tour equipment, view plans, meet trainers, and book a free trial.';

export function setPageMeta({ title, description } = {}) {
  if (typeof document === 'undefined') return;

  if (title) {
    document.title = title;
  } else {
    document.title = DEFAULT_TITLE;
  }

  const descContent = description || DEFAULT_DESCRIPTION;
  let meta = document.querySelector('meta[name="description"]');
  if (!meta) {
    meta = document.createElement('meta');
    meta.setAttribute('name', 'description');
    document.head.appendChild(meta);
  }
  meta.setAttribute('content', descContent);
}
