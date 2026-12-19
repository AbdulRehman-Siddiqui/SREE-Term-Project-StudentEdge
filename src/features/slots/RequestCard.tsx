import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { AppText, Card, StatusChip, type ChipTone } from '../../components';
import { spacing } from '../../theme';
import { redactPhoneNumbers } from '../posts/rules/phone';
import { REQUEST_STATUS_LABELS, type RequestStatus } from './rules/requestRules';
import { formatSlotDate, type SlotRequest } from './types';

const TONES: Record<RequestStatus, ChipTone> = { pending: 'warning', approved: 'success', rejected: 'danger', withdrawn: 'neutral' };

export function RequestCard({ request, viewer, children }: { request: SlotRequest; viewer: 'student' | 'faculty'; children?: ReactNode }) {
  return (
    <Card highlight={viewer === 'faculty' ? 'accent' : 'primary'}>
      <View style={styles.row}>
        <AppText variant="subheading">
          {formatSlotDate(request.date)}, {request.start}–{request.end}
        </AppText>
        <StatusChip label={REQUEST_STATUS_LABELS[request.status]} tone={TONES[request.status]} />
      </View>
      <AppText variant="caption" color="textMuted">
        {viewer === 'student' ? `with ${request.facultyName}` : `${request.studentName}${request.studentRoll ? ` · ${request.studentRoll}` : ''}`}
      </AppText>
      {request.topic ? <AppText>Topic: {redactPhoneNumbers(request.topic)}</AppText> : null}
      {request.status === 'approved' && viewer === 'student' ? (
        <AppText color="success">Approved. Visit the teacher’s office at this time.</AppText>
      ) : null}
      {children}
    </Card>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spacing.sm, flexWrap: 'wrap' },
});
