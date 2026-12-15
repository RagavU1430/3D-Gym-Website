import ModalSheet from '../ui/ModalSheet';

/**
 * Thin dark-editorial wrapper around ModalSheet (bottom sheet on mobile, centered modal on desktop).
 */
export default function AdminModal({ open, onClose, title, subtitle, children }) {
  return (
    <ModalSheet open={open} onClose={onClose} title={title} subtitle={subtitle} maxWidth="max-w-lg">
      {children}
    </ModalSheet>
  );
}
