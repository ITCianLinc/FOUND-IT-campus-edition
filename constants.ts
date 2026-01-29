
import { Category, Location, Post } from './types';

export const APP_NAME = "FoundIt! Campus";

export const MOCK_POSTS: Post[] = [
  {
    id: '1',
    type: 'LOST',
    title: 'Blue Laptop Charger',
    description: 'Left it near the window in the main library study area.',
    category: Category.ELECTRONICS,
    location: Location.LIBRARY,
    timestamp: Date.now() - 3600000 * 2,
    imageUrl: 'https://picsum.photos/seed/charger/400/300',
    reporterId: 'user_a',
    status: 'ACTIVE'
  },
  {
    id: '2',
    type: 'FOUND',
    title: 'Physics Textbook',
    description: 'Found on the bench near the physics lab. It has a name "Sarah" on the first page.',
    category: Category.BOOKS,
    location: Location.LABORATORY,
    timestamp: Date.now() - 3600000 * 5,
    imageUrl: 'https://picsum.photos/seed/book/400/300',
    reporterId: 'user_b',
    status: 'ACTIVE'
  },
  {
    id: '3',
    type: 'LOST',
    title: 'Silver Keychain',
    description: 'Lost my car keys with a silver keychain near the sports field.',
    category: Category.KEYS,
    location: Location.SPORTS_FIELD,
    timestamp: Date.now() - 86400000,
    imageUrl: 'https://picsum.photos/seed/keys/400/300',
    reporterId: 'user_c',
    status: 'ACTIVE'
  }
];
