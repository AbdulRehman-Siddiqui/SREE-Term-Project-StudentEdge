import { View } from 'react-native';
import { EmptyState, TopBar } from '../../../components';
import { useProfile } from '../../../features/auth/AuthProvider';
import { FacultySlots } from '../../../features/slots/FacultySlots';
import { StudentSlots } from '../../../features/slots/StudentSlots';

export default function CounsellingScreen() {
  const profile = useProfile();
  const faculty = profile.role === 'faculty';
  return (
    <>
      <TopBar
        title="Counselling"
        subtitle={faculty ? 'Your office-hour slots' : 'Book time with a teacher'}
        accent={faculty}
      />
      <View style={{ flex: 1 }}>
        {faculty ? (
          <FacultySlots profile={profile} />
        ) : profile.role === 'student' ? (
          <StudentSlots profile={profile} />
        ) : (
          <EmptyState icon="people-outline" title="For students and faculty" message="Counselling is available to current students and faculty." />
        )}
      </View>
    </>
  );
}
