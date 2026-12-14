import { Modal, Button } from 'react-bootstrap';

export default function ConfirmModal({
  show,
  title = 'Confirm action',
  message,
  confirmLabel = 'Confirm',
  confirmVariant = 'primary',
  onConfirm,
  onCancel,
}) {
  return (
    <Modal show={show} onHide={onCancel} centered>
      <Modal.Header closeButton>
        <Modal.Title className="h6 fw-bold">{title}</Modal.Title>
      </Modal.Header>
      <Modal.Body className="small text-muted">{message}</Modal.Body>
      <Modal.Footer>
        <Button variant="outline-secondary" size="sm" onClick={onCancel}>
          Cancel
        </Button>
        <Button
          variant={confirmVariant}
          size="sm"
          className={confirmVariant === 'primary' ? 'dhk-btn-primary' : ''}
          onClick={onConfirm}
        >
          {confirmLabel}
        </Button>
      </Modal.Footer>
    </Modal>
  );
}
