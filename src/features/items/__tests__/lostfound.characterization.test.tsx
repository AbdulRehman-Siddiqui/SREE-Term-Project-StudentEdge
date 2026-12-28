/**
 * Characterization test for Lost & Found (STUD-14). It records what the feature does today,
 * from the screens down to the Firebase calls, so that a refactoring can be checked against it.
 * Only the Firebase SDK, the router, the photo picker and the signed-in user are faked.
 * Do not change it during the refactoring, except for import lines.
 */
import * as ImagePicker from 'expo-image-picker';
import { isValidElement } from 'react';
import { act, create, type ReactTestInstance, type ReactTestRenderer } from 'react-test-renderer';
import ItemResponsesScreen from '../../../app/(app)/item-responses';
import LostAndFoundScreen from '../../../app/(app)/(tabs)/items';
import ReportItemScreen from '../../../app/(app)/items/new';
import { ToastProvider } from '../../../components';
import { markItemResolved, reportItem, respondToItem, subscribeToItems, subscribeToMyItemResponses, subscribeToResponsesForReporter, withdrawItemResponse } from '../../../services/items';
import { pickPhoto } from '../../../services/photos';
import type { Item } from '../types';
import { validateItem } from '../rules/validateItem';

jest.setTimeout(60_000); // the first render is slow on a cold cache

// ---------------------------------------------------------------- fakes

const mockAddDoc = jest.fn();
const mockSetDoc = jest.fn();
const mockUpdateDoc = jest.fn();
const mockDeleteDoc = jest.fn();
const mockUploadBytes = jest.fn();
const mockGetDownloadURL = jest.fn();
const mockUnsubscribe = jest.fn();
const mockPush = jest.fn();
const mockBack = jest.fn();
let mockParams: { kind?: string } = {};
let mockProfile = { uid: 'me', displayName: 'Ayesha Khan', email: 'l1f21bscs0001@ucp.edu.pk', role: 'student', rollNumber: null };
interface Listener {
  query: { collection: string; constraints: unknown[] };
  next: (snapshot: unknown) => void;
  error: (e: Error) => void;
}
let mockListeners: Listener[] = [];

jest.mock('../../../services/firebase', () => ({ db: 'db', storage: 'storage' }));
jest.mock('firebase/firestore', () => ({
  collection: (_db: unknown, name: string) => name,
  doc: (...parts: string[]) => parts.filter((p) => p !== 'db').join('/'),
  query: (collection: string, ...constraints: unknown[]) => ({ collection, constraints }),
  where: (...a: unknown[]) => ['where', ...a],
  orderBy: (...a: unknown[]) => ['orderBy', ...a],
  limit: (n: number) => ['limit', n],
  serverTimestamp: () => 'SERVER_TIME',
  addDoc: (...a: unknown[]) => mockAddDoc(...a),
  setDoc: (...a: unknown[]) => mockSetDoc(...a),
  updateDoc: (...a: unknown[]) => mockUpdateDoc(...a),
  deleteDoc: (...a: unknown[]) => mockDeleteDoc(...a),
  onSnapshot: (query: Listener['query'], next: Listener['next'], error: Listener['error']) => {
    mockListeners.push({ query, next, error });
    return mockUnsubscribe;
  },
}));
jest.mock('firebase/storage', () => ({
  ref: (_storage: unknown, path: string) => ({ path }),
  uploadBytes: (...a: unknown[]) => mockUploadBytes(...a),
  getDownloadURL: (...a: unknown[]) => mockGetDownloadURL(...a),
}));
jest.mock('expo-router', () => ({
  router: { push: (...a: unknown[]) => mockPush(...a), back: () => mockBack(), replace: jest.fn(), canGoBack: () => true },
  useLocalSearchParams: () => mockParams,
}));
jest.mock('expo-image-picker', () => ({
  requestCameraPermissionsAsync: jest.fn(),
  requestMediaLibraryPermissionsAsync: jest.fn(),
  launchCameraAsync: jest.fn(),
  launchImageLibraryAsync: jest.fn(),
}));
jest.mock('react-native-safe-area-context', () => ({
  ...jest.requireActual('react-native-safe-area-context'),
  useSafeAreaInsets: () => ({ top: 0, right: 0, bottom: 0, left: 0 }),
}));
jest.mock('../../auth/AuthProvider', () => ({ useProfile: () => mockProfile }));
jest.mock('../../../components/Icon', () => ({ Icon: () => null }));

const NOW = 1_800_000_000_000;
const HOUR = 3_600_000;
const picker = jest.mocked(ImagePicker);
const realFetch = globalThis.fetch;

const student = { uid: 'me', displayName: 'Ayesha Khan', email: 'l1f21bscs0001@ucp.edu.pk', role: 'student', rollNumber: null };
const faculty = { ...student, displayName: 'Dr. Sana Tariq', email: 'sana.tariq@ucp.edu.pk', role: 'faculty' };

const record = (id: string, data: Record<string, unknown>) => ({ id, data: () => data });
const snapshot = (...docs: ReturnType<typeof record>[]) => ({ docs });
const at = (millis: number) => ({ toMillis: () => millis });

const lostByMe = record('i1', {
  reporterId: 'me', reporterName: 'Ayesha Khan', kind: 'lost', description: 'Black Casio calculator with my name on the back',
  location: 'Library, 2nd floor', photoUrl: 'https://photos/i1', photoPath: 'items/me/1.jpg', status: 'open', createdAt: at(NOW - HOUR),
});
const foundByOther = record('i2', {
  reporterId: 'u2', reporterName: 'Hassan Ali', kind: 'found', description: 'Blue bottle, call 0300-1234567',
  location: 'Cafeteria', photoUrl: 'https://photos/i2', photoPath: 'items/u2/2.jpg', status: 'open', createdAt: at(NOW - 3 * HOUR),
});
const resolvedByMe = record('i3', { ...lostByMe.data(), status: 'resolved' });
const response = (id: string, itemId: string, type: string, createdAt: unknown) =>
  record(id, {
    type, itemId, itemKind: 'lost', itemDescription: 'Black Casio calculator with my name on the back', reporterId: 'me',
    responderId: 'u2', responderName: 'Hassan Ali', responderEmail: 'hassan.ali@ucp.edu.pk', createdAt,
  });

function resetFakes() {
  jest.clearAllMocks();
  mockListeners = [];
  mockParams = {};
  mockProfile = { ...student };
  mockAddDoc.mockResolvedValue({ id: 'new' });
  mockSetDoc.mockResolvedValue(undefined);
  mockUpdateDoc.mockResolvedValue(undefined);
  mockDeleteDoc.mockResolvedValue(undefined);
  mockUploadBytes.mockResolvedValue(undefined);
  mockGetDownloadURL.mockResolvedValue('https://photos/new');
  picker.requestCameraPermissionsAsync.mockResolvedValue({ granted: true } as never);
  picker.requestMediaLibraryPermissionsAsync.mockResolvedValue({ granted: true } as never);
  picker.launchCameraAsync.mockResolvedValue({ canceled: false, assets: [{ uri: 'file:///camera.jpg' }] } as never);
  picker.launchImageLibraryAsync.mockResolvedValue({ canceled: false, assets: [{ uri: 'file:///gallery.jpg' }] } as never);
  photoOfType('image/png');
}
function photoOfType(type: string) {
  globalThis.fetch = jest.fn().mockResolvedValue({ blob: async () => ({ type }) });
}

let screen: ReactTestRenderer | null = null;
beforeEach(() => {
  jest.useFakeTimers({ now: NOW });
  resetFakes();
});
afterEach(async () => {
  await act(async () => screen?.unmount());
  screen = null;
  jest.useRealTimers();
  globalThis.fetch = realFetch;
});

// ---------------------------------------------------------------- screen helpers

async function show(ui: React.ReactElement) {
  await act(async () => {
    screen = create(<ToastProvider>{ui}</ToastProvider>);
  });
}
const root = () => screen!.root;
/**
 * What ends up on the screen. FlatList also keeps its header and empty state as unrendered JSX in props;
 * those are left out, because they show how the code is split up, not what the user sees. Their rendered
 * output is still included.
 */
function rendered() {
  type Node = ReturnType<ReactTestRenderer['toJSON']> | string;
  const clean = (node: Node): Node => {
    if (Array.isArray(node)) return node.map((n) => clean(n)) as Node;
    if (!node || typeof node === 'string') return node;
    const props = Object.fromEntries(Object.entries(node.props).filter(([, value]) => !isValidElement(value)));
    return Object.assign(Object.create(Object.getPrototypeOf(node)), node, {
      $$typeof: Symbol.for('react.test.json'),
      props,
      children: node.children?.map((n) => clean(n)) ?? null,
    }) as Node;
  };
  return clean(screen!.toJSON());
}
/** The newest listener on a collection, optionally filtered by the field of its first `where`. */
function listener(collection: string, field?: string): Listener {
  const found = mockListeners.filter((l) => l.query.collection === collection && (!field || (l.query.constraints[0] as string[])[1] === field));
  return found[found.length - 1];
}
async function emit(l: Listener, ...docs: ReturnType<typeof record>[]) {
  await act(async () => l.next(snapshot(...docs)));
}
/** All visible text, in order. */
function texts(node: ReactTestInstance = root()): string[] {
  return node
    .findAll((n) => (n.type as unknown) === 'Text' && !hasTextParent(n))
    .map(flatten);
}
function hasTextParent(n: ReactTestInstance): boolean {
  for (let p = n.parent; p; p = p.parent) if ((p.type as unknown) === 'Text') return true;
  return false;
}
const flatten = (n: ReactTestInstance | string): string => (typeof n === 'string' ? n : n.children.map(flatten).join(''));
/** Pressable elements by their accessibility label. */
const pressables = (label: string) => root().findAll((n) => n.props.accessibilityLabel === label && typeof n.props.onPress === 'function', { deep: false });
async function press(label: string, index = 0) {
  const target = pressables(label)[index];
  if (!target) throw new Error(`No button "${label}". Visible: ${texts().join(' | ')}`);
  await act(async () => target.props.onPress());
}
async function type(label: string, value: string) {
  const input = root().findAll((n) => n.props.accessibilityLabel === label && typeof n.props.onChangeText === 'function', { deep: false })[0];
  await act(async () => input.props.onChangeText(value));
}

// ---------------------------------------------------------------- validation messages

describe('validation messages', () => {
  const ok = { kind: 'lost' as const, description: 'Black Casio calculator', location: 'Library', photoUri: 'file:///p.jpg' };
  it.each([
    ['complete report', {}, {}],
    ['no kind', { kind: null }, { kind: 'Choose lost or found.' }],
    ['unknown kind', { kind: 'stolen' as never }, { kind: 'Choose lost or found.' }],
    ['no description', { description: '   ' }, { description: 'Description is required.' }],
    ['9 characters', { description: ' 123456789 ' }, { description: 'Add a bit more detail (at least 10 characters).' }],
    ['10 characters', { description: 'abcdefghij' }, {}],
    ['500 characters', { description: 'a'.repeat(500) }, {}],
    ['501 characters', { description: 'a'.repeat(501) }, { description: 'Keep it under 500 characters.' }],
    ['phone number', { description: 'Blue bottle, call 0300-1234567' }, { description: 'Remove phone numbers. People can find you through Student-Edge.' }],
    ['no location', { location: ' ' }, { location: 'Location is required.' }],
    ['100 character location', { location: 'a'.repeat(100) }, {}],
    ['101 character location', { location: 'a'.repeat(101) }, { location: 'Keep it under 100 characters.' }],
    ['no photo', { photoUri: null }, { photoUri: 'A photo is required.' }],
  ])('%s', (_name, change, errors) => expect(validateItem({ ...ok, ...change })).toEqual(errors));
});

// ---------------------------------------------------------------- creating an item

describe('creating an item', () => {
  const draft = { kind: 'found' as const, description: '  Blue water bottle  ', location: ' Cafeteria ', photoUri: 'file:///p.jpg' };

  it('uploads the photo to items/{uid}/{time}.jpg, then saves exactly these fields', async () => {
    await reportItem({ uid: 'me', displayName: 'Ayesha Khan' }, draft);
    expect(globalThis.fetch).toHaveBeenCalledWith('file:///p.jpg');
    expect(mockUploadBytes).toHaveBeenCalledWith({ path: `items/me/${NOW}.jpg` }, { type: 'image/png' }, { contentType: 'image/png' });
    expect(mockGetDownloadURL).toHaveBeenCalledWith({ path: `items/me/${NOW}.jpg` });
    expect(mockAddDoc.mock.calls).toEqual([
      [
        'items',
        {
          reporterId: 'me',
          reporterName: 'Ayesha Khan',
          kind: 'found',
          description: 'Blue water bottle',
          location: 'Cafeteria',
          photoUrl: 'https://photos/new',
          photoPath: `items/me/${NOW}.jpg`,
          status: 'open',
          createdAt: 'SERVER_TIME',
        },
      ],
    ]);
  });
  it.each([
    ['image/webp', 'image/webp'],
    ['', 'image/jpeg'],
    ['application/octet-stream', 'image/jpeg'],
  ])('photo type "%s" is stored as %s', async (blobType, contentType) => {
    photoOfType(blobType);
    await reportItem({ uid: 'me', displayName: 'A' }, draft);
    expect(mockUploadBytes.mock.calls[0][2]).toEqual({ contentType });
  });
  it('saves nothing when the upload fails', async () => {
    mockUploadBytes.mockRejectedValue(new Error('storage down'));
    await expect(reportItem({ uid: 'me', displayName: 'A' }, draft)).rejects.toThrow('storage down');
    expect(mockAddDoc).not.toHaveBeenCalled();
  });
});

// ---------------------------------------------------------------- photo picker

describe('choosing a photo', () => {
  const options = { mediaTypes: ['images'], quality: 0.6, allowsEditing: true, aspect: [4, 3] };
  it('camera and gallery use the same options', async () => {
    await expect(pickPhoto('camera')).resolves.toBe('file:///camera.jpg');
    await expect(pickPhoto('library')).resolves.toBe('file:///gallery.jpg');
    expect(picker.launchCameraAsync).toHaveBeenCalledWith(options);
    expect(picker.launchImageLibraryAsync).toHaveBeenCalledWith(options);
  });
  it('cancelled gives null; refused permission gives a message', async () => {
    picker.launchCameraAsync.mockResolvedValue({ canceled: true, assets: null } as never);
    await expect(pickPhoto('camera')).resolves.toBeNull();
    picker.requestCameraPermissionsAsync.mockResolvedValue({ granted: false } as never);
    picker.requestMediaLibraryPermissionsAsync.mockResolvedValue({ granted: false } as never);
    await expect(pickPhoto('camera')).rejects.toThrow('Allow camera access to take a photo.');
    await expect(pickPhoto('library')).rejects.toThrow('Allow photo access to choose a picture.');
  });
});

// ---------------------------------------------------------------- lists, order and status changes

describe('item service', () => {
  it.each(['open', 'resolved'] as const)('%s list: that status, newest first, at most 100', (status) => {
    const onData = jest.fn();
    expect(subscribeToItems(status, onData, jest.fn())).toBe(mockUnsubscribe);
    expect(listener('items').query.constraints).toEqual([['where', 'status', '==', status], ['orderBy', 'createdAt', 'desc'], ['limit', 100]]);
    listener('items').next(snapshot(foundByOther, lostByMe));
    expect(onData.mock.calls[0][0].map((i: Item) => i.id)).toEqual(['i2', 'i1']); // the server's order is kept
    expect(onData.mock.calls[0][0][1]).toEqual({
      id: 'i1', reporterId: 'me', reporterName: 'Ayesha Khan', kind: 'lost', description: 'Black Casio calculator with my name on the back',
      location: 'Library, 2nd floor', photoUrl: 'https://photos/i1', status: 'open', createdAt: NOW - HOUR,
    });
  });
  it('an item without a server time yet uses the device time', () => {
    const onData = jest.fn();
    subscribeToItems('open', onData, jest.fn());
    listener('items').next(snapshot(record('i9', { ...lostByMe.data(), createdAt: null })));
    expect(onData.mock.calls[0][0][0].createdAt).toBe(NOW);
  });
  it('resolving changes only status and resolvedAt', async () => {
    await markItemResolved('i1');
    expect(mockUpdateDoc.mock.calls).toEqual([['items/i1', { status: 'resolved', resolvedAt: 'SERVER_TIME' }]]);
  });
  it('responding and withdrawing use {itemId}_{uid}_{type}', async () => {
    const item = { id: 'i2', kind: 'found', description: 'Blue bottle', reporterId: 'u2' } as Item;
    await respondToItem({ uid: 'me', displayName: 'Ayesha Khan', email: 'a@ucp.edu.pk' }, item, 'mine');
    expect(mockSetDoc.mock.calls).toEqual([
      [
        'itemResponses/i2_me_mine',
        {
          type: 'mine', itemId: 'i2', itemKind: 'found', itemDescription: 'Blue bottle', reporterId: 'u2',
          responderId: 'me', responderName: 'Ayesha Khan', responderEmail: 'a@ucp.edu.pk', createdAt: 'SERVER_TIME',
        },
      ],
    ]);
    await withdrawItemResponse('i2', 'me', 'mine');
    expect(mockDeleteDoc.mock.calls).toEqual([['itemResponses/i2_me_mine']]);
  });
  it('my responses are "{itemId}_{type}" keys', () => {
    const onData = jest.fn();
    subscribeToMyItemResponses('me', onData, jest.fn());
    expect(listener('itemResponses').query.constraints).toEqual([['where', 'responderId', '==', 'me']]);
    listener('itemResponses').next(snapshot(response('a', 'i2', 'mine', at(1)), response('b', 'i4', 'found', at(2))));
    expect(onData.mock.calls[0][0]).toEqual(new Set(['i2_mine', 'i4_found']));
  });
  it('responses to my reports are sorted newest first', () => {
    const onData = jest.fn();
    subscribeToResponsesForReporter('me', onData, jest.fn());
    expect(listener('itemResponses').query.constraints).toEqual([['where', 'reporterId', '==', 'me']]);
    listener('itemResponses').next(snapshot(response('old', 'i1', 'found', at(1)), response('pending', 'i1', 'mine', null), response('new', 'i1', 'mine', at(2))));
    const list = onData.mock.calls[0][0];
    expect(list.map((r: { id: string }) => r.id)).toEqual(['pending', 'new', 'old']);
    expect(list[1]).toEqual({
      id: 'new', type: 'mine', itemId: 'i1', itemKind: 'lost', itemDescription: 'Black Casio calculator with my name on the back',
      reporterId: 'me', responderId: 'u2', responderName: 'Hassan Ali', responderEmail: 'hassan.ali@ucp.edu.pk', createdAt: 2,
    });
  });
});

// ---------------------------------------------------------------- Lost & Found tab

describe('Lost & Found tab', () => {
  it('loading, then open items, as a student', async () => {
    await show(<LostAndFoundScreen />);
    expect(texts()).toContain('Loading items…');
    await emit(listener('itemResponses', 'reporterId'), response('a', 'i1', 'found', at(1)), response('b', 'i1', 'found', at(2)), response('c', 'i1', 'mine', at(3)));
    await emit(listener('itemResponses', 'responderId'), response('d', 'i2', 'mine', at(1)));
    await emit(listener('items'), lostByMe, foundByOther);
    expect(rendered()).toMatchSnapshot();
    await press('2 found it · 1 say it is theirs');
    expect(mockPush).toHaveBeenLastCalledWith('/item-responses');
  });
  it('the header counts lost, found and your own items separately', async () => {
    await show(<LostAndFoundScreen />);
    const lostByOther = record('i5', { ...foundByOther.data(), kind: 'lost' });
    await emit(listener('items'), lostByMe, record('i6', lostByMe.data()), lostByOther, foundByOther);
    expect(texts().slice(0, 16)).toMatchSnapshot(); // 4 open: 3 lost, 1 found, 2 yours
  });
  it('open items as faculty (amber accent)', async () => {
    mockProfile = { ...faculty };
    await show(<LostAndFoundScreen />);
    await emit(listener('items'), lostByMe, foundByOther);
    expect(rendered()).toMatchSnapshot();
  });
  it('switching to Resolved clears the list and loads the resolved items', async () => {
    await show(<LostAndFoundScreen />);
    await emit(listener('items'), lostByMe);
    await press('Resolved');
    expect(texts()).toContain('Loading items…');
    expect(listener('items').query.constraints[0]).toEqual(['where', 'status', '==', 'resolved']);
    await emit(listener('items'), resolvedByMe, record('i4', { ...foundByOther.data(), status: 'resolved' }));
    expect(rendered()).toMatchSnapshot();
  });
  it('empty open and resolved lists', async () => {
    await show(<LostAndFoundScreen />);
    await emit(listener('items'));
    expect(rendered()).toMatchSnapshot();
    await press('Resolved');
    await emit(listener('items'));
    expect(rendered()).toMatchSnapshot();
  });
  it('load error, then retry', async () => {
    await show(<LostAndFoundScreen />);
    await act(async () => listener('items').error(new Error('boom')));
    expect(texts()).toContain('Could not load lost and found items.');
    expect(rendered()).toMatchSnapshot();
    const before = mockListeners.length;
    await press('Try again');
    expect(texts()).toContain('Loading items…');
    expect(mockListeners.length).toBe(before + 1);
    await emit(listener('items'), lostByMe);
    expect(texts()).not.toContain('Could not load lost and found items.');
  });
  it('the report buttons open the form with the kind filled in', async () => {
    await show(<LostAndFoundScreen />);
    await emit(listener('items'));
    await press('Report lost');
    await press('Report found');
    await press('Report a lost or found item');
    expect(mockPush.mock.calls).toEqual([
      [{ pathname: '/items/new', params: { kind: 'lost' } }],
      [{ pathname: '/items/new', params: { kind: 'found' } }],
      ['/items/new'],
    ]);
  });
  it('status change: confirm, save, message', async () => {
    await show(<LostAndFoundScreen />);
    await emit(listener('items'), lostByMe);
    await press('Mark as resolved');
    expect(texts()).toContain('Mark as resolved?');
    expect(mockUpdateDoc).not.toHaveBeenCalled();
    await press('Cancel');
    expect(texts()).not.toContain('Mark as resolved?');
    await press('Mark as resolved');
    await press('Mark resolved');
    expect(mockUpdateDoc.mock.calls).toEqual([['items/i1', { status: 'resolved', resolvedAt: 'SERVER_TIME' }]]);
    expect(texts()).toContain('Marked as resolved. Thank you!');
    expect(texts()).not.toContain('Mark as resolved?');
  });
  it('status change fails: message, and the dialog stays open', async () => {
    mockUpdateDoc.mockRejectedValue(new Error('boom'));
    await show(<LostAndFoundScreen />);
    await emit(listener('items'), lostByMe);
    await press('Mark as resolved');
    await press('Mark resolved');
    expect(texts()).toEqual(expect.arrayContaining(['Could not update the item.', 'Mark as resolved?']));
  });
  it('responding, undoing, and a failed response', async () => {
    await show(<LostAndFoundScreen />);
    await emit(listener('items'), foundByOther);
    await press('I found this');
    expect(mockSetDoc.mock.calls[0][0]).toBe('itemResponses/i2_me_found');
    expect(texts()).toContain('Hassan Ali will see that you found it and can email you.');
    await press('This is mine');
    expect(mockSetDoc.mock.calls[1][0]).toBe('itemResponses/i2_me_mine');
    expect(texts()).toContain('Hassan Ali will see that it is yours and can email you.');
    await emit(listener('itemResponses', 'responderId'), response('d', 'i2', 'mine', at(1)));
    await press('Marked as yours · undo');
    expect(mockDeleteDoc.mock.calls).toEqual([['itemResponses/i2_me_mine']]);
    expect(texts()).toContain('Response withdrawn.');
    mockSetDoc.mockRejectedValue(new Error('boom'));
    await press('I found this');
    expect(texts()).toContain('Could not save "I found this". Please try again.');
  });
});

// ---------------------------------------------------------------- report form

describe('report item form', () => {
  it('an empty form shows every message and saves nothing', async () => {
    await show(<ReportItemScreen />);
    expect(rendered()).toMatchSnapshot();
    await press('Submit report');
    expect(texts()).toEqual(expect.arrayContaining(['Choose lost or found.', 'A photo is required.', 'Description is required.', 'Location is required.']));
    expect(rendered()).toMatchSnapshot();
    expect(mockUploadBytes).not.toHaveBeenCalled();
  });
  it('a complete report is saved, confirmed, and goes back', async () => {
    mockParams = { kind: 'found' };
    await show(<ReportItemScreen />);
    await press('Gallery');
    await type('Description', 'Blue water bottle');
    await type('Location', 'Cafeteria');
    expect(rendered()).toMatchSnapshot();
    await press('Submit report');
    expect(mockAddDoc.mock.calls[0][1]).toMatchObject({ kind: 'found', description: 'Blue water bottle', location: 'Cafeteria', status: 'open' });
    expect(globalThis.fetch).toHaveBeenCalledWith('file:///gallery.jpg');
    expect(texts()).toContain('Reported. It is now listed as open.');
    expect(mockBack).toHaveBeenCalledTimes(1);
  });
  it('a failed save keeps the form and shows a message', async () => {
    mockUploadBytes.mockRejectedValue(new Error('boom'));
    mockParams = { kind: 'lost' };
    await show(<ReportItemScreen />);
    await press('Camera');
    await type('Description', 'Black Casio calculator');
    await type('Location', 'Library');
    await press('Submit report');
    expect(texts()).toContain('Could not upload your report. Please try again.');
    expect(pressables('Submit report')).toHaveLength(1);
    expect(mockBack).not.toHaveBeenCalled();
  });
  it('a refused camera shows a message', async () => {
    picker.requestCameraPermissionsAsync.mockResolvedValue({ granted: false } as never);
    await show(<ReportItemScreen />);
    await press('Camera');
    expect(texts()).toContain('Allow camera access to take a photo.');
  });
  it('an unknown kind in the link is ignored, and faculty can report', async () => {
    mockProfile = { ...faculty };
    mockParams = { kind: 'stolen' };
    await show(<ReportItemScreen />);
    await press('Submit report');
    expect(texts()).toContain('Choose lost or found.');
  });
  it.each(['alumnus', 'admin'])('%s cannot report', async (role) => {
    mockProfile = { ...student, role };
    await show(<ReportItemScreen />);
    expect(texts()).toContain('Lost & Found reports are for students and faculty.');
    expect(pressables('Submit report')).toHaveLength(0);
  });
});

// ---------------------------------------------------------------- responses screen

describe('responses screen', () => {
  it('loading, error with retry, list, and empty', async () => {
    await show(<ItemResponsesScreen />);
    expect(texts()).toContain('Loading responses…');
    await act(async () => listener('itemResponses').error(new Error('boom')));
    expect(texts()).toContain('Could not load responses.');
    await press('Try again');
    await emit(listener('itemResponses'), response('a', 'i1', 'found', at(NOW - 2 * HOUR)), response('b', 'i1', 'mine', at(NOW - HOUR)));
    expect(rendered()).toMatchSnapshot();
    await emit(listener('itemResponses'));
    expect(rendered()).toMatchSnapshot();
  });
});
