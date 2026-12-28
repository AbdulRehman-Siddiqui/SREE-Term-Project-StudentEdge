import { AppText } from '../../components';

/** Red message under a form field; nothing when the field is fine. */
export function FieldError({ message }: { message?: string }) {
  if (!message) return null;
  return (
    <AppText variant="caption" color="danger">
      {message}
    </AppText>
  );
}
