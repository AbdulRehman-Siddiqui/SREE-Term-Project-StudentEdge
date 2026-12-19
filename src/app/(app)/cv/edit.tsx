import { router, useLocalSearchParams } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { AppText, Button, Card, ChoiceChips, ErrorState, goBack, Input, LoadingState, Screen, TopBar, useToast } from '../../../components';
import { useProfile } from '../../../features/auth/AuthProvider';
import {
  CV_SECTIONS,
  emptyCvAnswers,
  emptyEducation,
  emptyExperience,
  emptyProject,
  type CvAnswers,
  type CvSectionId,
} from '../../../features/cv/types';
import { firstSectionWithErrors, parseSkills, validateCvAnswers, type CvErrors } from '../../../features/cv/validation';
import { saveCv, loadCv } from '../../../services/cv';
import { friendlyError } from '../../../services/errors';
import { spacing } from '../../../theme';

const ORDER = CV_SECTIONS.map((s) => s.id);
const SECTION_ALIASES: Record<string, CvSectionId> = { summary: 'personal' };

export default function CvEditScreen() {
  const profile = useProfile();
  const toast = useToast();
  const params = useLocalSearchParams<{ section?: string; from?: string }>();
  const initialSection = (SECTION_ALIASES[params.section ?? ''] ?? params.section) as CvSectionId | undefined;
  const [section, setSection] = useState<CvSectionId>(ORDER.includes(initialSection as CvSectionId) ? initialSection! : 'personal');
  const [answers, setAnswers] = useState<CvAnswers | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [errors, setErrors] = useState<CvErrors>({});
  const [busy, setBusy] = useState<'save' | 'generate' | null>(null);

  const load = useCallback(() => {
    loadCv(profile.uid)
      .then((stored) => setAnswers(stored?.answers ?? emptyCvAnswers({ fullName: profile.displayName, email: profile.email })))
      .catch((e) => setLoadError(friendlyError(e, 'Could not load your CV.')));
  }, [profile.uid, profile.displayName, profile.email]);
  useEffect(load, [load]);

  if (profile.role !== 'student') {
    return (
      <>
        <TopBar title="CV builder" onBack={() => goBack()} />
        <Screen scroll>
          <AppText color="textMuted">The CV builder is for current students.</AppText>
        </Screen>
      </>
    );
  }
  if (loadError) return <ErrorState message={loadError} onRetry={() => { setLoadError(null); load(); }} />;
  if (!answers) return <LoadingState message="Loading your CV…" />;

  const a = answers;
  const err = (path: string) => errors[path];
  const update = (next: CvAnswers) => setAnswers(next);
  const index = ORDER.indexOf(section);

  async function persist(kind: 'save' | 'generate') {
    if (kind === 'generate') {
      const e = validateCvAnswers(a);
      setErrors(e);
      const first = firstSectionWithErrors(e, ORDER);
      if (first) {
        setSection(first);
        toast(`Please complete the required fields in ${CV_SECTIONS.find((s) => s.id === first)!.title}.`, 'error');
        return;
      }
    }
    setBusy(kind);
    try {
      await saveCv(profile.uid, a);
      // Opened from the preview: go back to it (it reloads on focus). Otherwise open the preview.
      if (kind === 'generate') {
        if (params.from === 'preview' && router.canGoBack()) router.back();
        else router.replace('/cv/preview');
      }
      else toast('Draft saved.', 'success');
    } catch (e) {
      toast(friendlyError(e, 'Could not save your CV.'), 'error');
    } finally {
      setBusy(null);
    }
  }

  function go(to: CvSectionId) {
    setSection(to);
  }

  return (
    <>
      <TopBar title="CV builder" subtitle={`Step ${index + 1} of ${ORDER.length} · ${CV_SECTIONS[index]!.title}`} onBack={() => goBack('/cv')} />
      <View style={styles.steps}>
        <ChoiceChips
          label="Section"
          required={false}
          choices={CV_SECTIONS.map((s) => ({
            value: s.id,
            label: Object.keys(errors).some((k) => k.split('.')[0] === s.id) ? `${s.title} !` : s.title,
          }))}
          value={section}
          onChange={go}
        />
      </View>
      <Screen scroll>
        {section === 'personal' ? (
          <Card>
            <Input label="Full name" required value={a.personal.fullName} error={err('personal.fullName')} onChangeText={(v) => update({ ...a, personal: { ...a.personal, fullName: v } })} />
            <Input label="Email" required value={a.personal.email} error={err('personal.email')} keyboardType="email-address" autoCapitalize="none" onChangeText={(v) => update({ ...a, personal: { ...a.personal, email: v } })} />
            <Input label="City" required value={a.personal.city} error={err('personal.city')} onChangeText={(v) => update({ ...a, personal: { ...a.personal, city: v } })} />
            <Input label="LinkedIn" value={a.personal.linkedin} autoCapitalize="none" placeholder="linkedin.com/in/your-name" onChangeText={(v) => update({ ...a, personal: { ...a.personal, linkedin: v } })} />
            <Input label="GitHub or portfolio" value={a.personal.github} autoCapitalize="none" onChangeText={(v) => update({ ...a, personal: { ...a.personal, github: v } })} />
            <Input label="Professional summary" multiline value={a.personal.summary} error={err('personal.summary')} helper="2–3 sentences about you and the role you want. Phone numbers are not allowed." onChangeText={(v) => update({ ...a, personal: { ...a.personal, summary: v } })} />
          </Card>
        ) : null}

        {section === 'education' ? (
          <>
            {err('education') ? <AppText color="danger">{err('education')}</AppText> : null}
            {a.education.map((ed, i) => {
              const set = (patch: Partial<typeof ed>) => update({ ...a, education: a.education.map((x, j) => (j === i ? { ...x, ...patch } : x)) });
              return (
                <Card key={i}>
                  <AppText variant="subheading">Education {i + 1}</AppText>
                  <Input label="Institution" required value={ed.institution} error={err(`education.${i}.institution`)} onChangeText={(v) => set({ institution: v })} />
                  <Input label="Degree" required value={ed.degree} error={err(`education.${i}.degree`)} placeholder="BS Computer Science" onChangeText={(v) => set({ degree: v })} />
                  <View style={styles.row}>
                    <View style={styles.flex}><Input label="Start year" required value={ed.startYear} error={err(`education.${i}.startYear`)} keyboardType="number-pad" maxLength={4} onChangeText={(v) => set({ startYear: v })} /></View>
                    <View style={styles.flex}><Input label="End year" required value={ed.endYear} error={err(`education.${i}.endYear`)} placeholder="2025 or Present" onChangeText={(v) => set({ endYear: v })} /></View>
                  </View>
                  <Input label="Grade / CGPA" value={ed.grade} onChangeText={(v) => set({ grade: v })} />
                  {a.education.length > 1 ? <Button title="Remove" variant="ghost" icon="trash-outline" onPress={() => update({ ...a, education: a.education.filter((_, j) => j !== i) })} /> : null}
                </Card>
              );
            })}
            <Button title="Add education" variant="secondary" icon="add" onPress={() => update({ ...a, education: [...a.education, emptyEducation()] })} />
          </>
        ) : null}

        {section === 'skills' ? (
          <Card>
            <Input label="Skills" required multiline value={a.skills} error={err('skills')} helper="Separate with commas, e.g. Java, SQL, Figma, Teamwork" onChangeText={(v) => update({ ...a, skills: v })} />
            <AppText variant="caption" color="textMuted">{parseSkills(a.skills).length} skills</AppText>
          </Card>
        ) : null}

        {section === 'projects' ? (
          <>
            {a.projects.length === 0 ? <AppText color="textMuted">Optional. Add your final-year project or course projects.</AppText> : null}
            {a.projects.map((pr, i) => {
              const set = (patch: Partial<typeof pr>) => update({ ...a, projects: a.projects.map((x, j) => (j === i ? { ...x, ...patch } : x)) });
              return (
                <Card key={i}>
                  <AppText variant="subheading">Project {i + 1}</AppText>
                  <Input label="Title" required value={pr.title} error={err(`projects.${i}.title`)} onChangeText={(v) => set({ title: v })} />
                  <Input label="Technologies" value={pr.tech} placeholder="React Native, Firebase" onChangeText={(v) => set({ tech: v })} />
                  <Input label="What you did" required multiline value={pr.description} error={err(`projects.${i}.description`)} helper="One point per line." onChangeText={(v) => set({ description: v })} />
                  <Input label="Link" value={pr.link} autoCapitalize="none" onChangeText={(v) => set({ link: v })} />
                  <Button title="Remove" variant="ghost" icon="trash-outline" onPress={() => update({ ...a, projects: a.projects.filter((_, j) => j !== i) })} />
                </Card>
              );
            })}
            <Button title="Add project" variant="secondary" icon="add" onPress={() => update({ ...a, projects: [...a.projects, emptyProject()] })} />
          </>
        ) : null}

        {section === 'experience' ? (
          <>
            {a.experience.length === 0 ? <AppText color="textMuted">Optional. Internships, part-time jobs, TA roles or volunteering.</AppText> : null}
            {a.experience.map((ex, i) => {
              const set = (patch: Partial<typeof ex>) => update({ ...a, experience: a.experience.map((x, j) => (j === i ? { ...x, ...patch } : x)) });
              return (
                <Card key={i}>
                  <AppText variant="subheading">Experience {i + 1}</AppText>
                  <Input label="Role" required value={ex.role} error={err(`experience.${i}.role`)} onChangeText={(v) => set({ role: v })} />
                  <Input label="Organisation" required value={ex.organisation} error={err(`experience.${i}.organisation`)} onChangeText={(v) => set({ organisation: v })} />
                  <View style={styles.row}>
                    <View style={styles.flex}><Input label="Start" required value={ex.start} error={err(`experience.${i}.start`)} placeholder="Jun 2024" onChangeText={(v) => set({ start: v })} /></View>
                    <View style={styles.flex}><Input label="End" value={ex.end} placeholder="Blank if current" onChangeText={(v) => set({ end: v })} /></View>
                  </View>
                  <Input label="What you did" multiline value={ex.description} helper="One point per line." onChangeText={(v) => set({ description: v })} />
                  <Button title="Remove" variant="ghost" icon="trash-outline" onPress={() => update({ ...a, experience: a.experience.filter((_, j) => j !== i) })} />
                </Card>
              );
            })}
            <Button title="Add experience" variant="secondary" icon="add" onPress={() => update({ ...a, experience: [...a.experience, emptyExperience()] })} />
          </>
        ) : null}

        <View style={styles.row}>
          {index > 0 ? <Button title="Back" variant="secondary" style={styles.flex} onPress={() => go(ORDER[index - 1]!)} /> : null}
          {index < ORDER.length - 1 ? <Button title="Next" style={styles.flex} onPress={() => go(ORDER[index + 1]!)} /> : null}
        </View>
        <Button title={params.from === 'preview' ? 'Update CV' : 'Generate CV'} icon="document-text-outline" loading={busy === 'generate'} disabled={!!busy} onPress={() => persist('generate')} />
        <Button title="Save draft" variant="ghost" loading={busy === 'save'} disabled={!!busy} onPress={() => persist('save')} />
      </Screen>
    </>
  );
}

const styles = StyleSheet.create({
  steps: { paddingHorizontal: spacing.lg, paddingTop: spacing.md },
  row: { flexDirection: 'row', gap: spacing.md },
  flex: { flex: 1 },
});
