/** Fixed values for Lost & Found. The collection and folder names must match firestore.rules and storage.rules. */
export const ITEMS_COLLECTION = 'items';
export const ITEM_RESPONSES_COLLECTION = 'itemResponses';
export const ITEM_LIST_LIMIT = 100;

export const ITEM_PHOTO_FOLDER = 'items';
export const DEFAULT_PHOTO_TYPE = 'image/jpeg';
/** 0 to 1. Keeps phone photos well under the 5 MB upload limit. */
export const PHOTO_QUALITY = 0.6;
export const PHOTO_ASPECT: [number, number] = [4, 3];
