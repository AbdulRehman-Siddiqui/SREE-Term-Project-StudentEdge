import { useEffect, useMemo, useState } from 'react';
import { AppText, Button, Card, ChoiceChips, goBack, Screen, TopBar, useToast } from '../../../components';
import { useProfile } from '../../../features/auth/AuthProvider';
import {
  fromMinutes,
  OFFICE_HOURS,
  toMinutes,
  upcomingOfficeDays,
  validateSlot,
  type SlotErrors,
} from '../../../features/slots/rules/slotRules';
import { formatSlotDate, type Slot } from '../../../features/slots/types';
import { friendlyError } from '../../../services/errors';
import { createSlot, subscribeToFacultySlots } from '../../../services/slots';

const DURATIONS = [15, 30, 45, 60, 90];

function startTimes() {
  const out: string[] = [];
  for (let m = toMinutes(OFFICE_HOURS.start); m < toMinutes(OFFICE_HOURS.end); m += 30) out.push(fromMinutes(m));
  return out;
}

export default function NewSlotScreen() {
  const profile = useProfile();
  const toast = useToast();
  const [date, setDate] = useState<string | null>(null);
  const [start, setStart] = useState<string | null>(null);
  const [duration, setDuration] = useState<number | null>(30);
  const [errors, setErrors] = useState<SlotErrors>({});
  const [busy, setBusy] = useState(false);
  const [mine, setMine] = useState<Slot[]>([]);
  const days = useMemo(() => upcomingOfficeDays(new Date(), 10), []);
  const end = start && duration ? fromMinutes(toMinutes(start) + duration) : '';

  useEffect(() => subscribeToFacultySlots(profile.uid, setMine, () => undefined), [profile.uid]);

  if (profile.role !== 'faculty') {
    return (
      <>
        <TopBar title="Add slot" onBack={() => goBack('/counselling')} />
        <Screen scroll>
          <AppText color="textMuted">Only faculty can add counselling slots.</AppText>
        </Screen>
      </>
    );
  }

  async function save() {
    const input = { date: date ?? '', start: start ?? '', end };
    const e = validateSlot(input, new Date(), mine);
    if (!duration) e.end = 'End time is required.';
    setErrors(e);
    if (Object.keys(e).length) return;
    setBusy(true);
    try {
      await createSlot(profile, input);
      toast('Slot is now open for students.', 'success');
      goBack('/counselling');
    } catch (err) {
      setErrors({ overlap: friendlyError(err, 'Could not save the slot.') });
      setBusy(false);
    }
  }

  return (
    <>
      <TopBar title="Add counselling slot" subtitle={`Office hours: Mon–Fri ${OFFICE_HOURS.start}–${OFFICE_HOURS.end}`} onBack={() => goBack('/counselling')} accent />
      <Screen scroll>
        <Card highlight="accent">
          <ChoiceChips label="Date" choices={days.map((d) => ({ value: d, label: formatSlotDate(d) }))} value={date} onChange={setDate} error={errors.date} />
          <ChoiceChips label="Start time" choices={startTimes().map((t) => ({ value: t, label: t }))} value={start} onChange={setStart} error={errors.start} />
          <ChoiceChips
            label="Length"
            choices={DURATIONS.map((d) => ({ value: d, label: `${d} min` }))}
            value={duration}
            onChange={setDuration}
            error={errors.end}
          />
          <AppText color="textMuted">{start && end ? `Slot: ${start} – ${end}` : 'Choose a date, start time and length.'}</AppText>
          {errors.overlap ? <AppText color="danger" accessibilityRole="alert">{errors.overlap}</AppText> : null}
          <Button title="Open slot" variant="accent" loading={busy} onPress={save} />
        </Card>
      </Screen>
    </>
  );
}
