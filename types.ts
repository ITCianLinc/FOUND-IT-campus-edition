
export type ItemType = 'LOST' | 'FOUND';

export enum Category {
  ID_CARDS = 'ID/Cards',
  ELECTRONICS = 'Electronics',
  BOOKS = 'Books/Notes',
  CLOTHING = 'Clothing',
  KEYS = 'Keys',
  OTHER = 'Other'
}

export enum Location {
  LIBRARY = 'Library',
  HOSTEL = 'Hostel',
  CAFETERIA = 'Cafeteria',
  SPORTS_FIELD = 'Sports Field',
  LECTURE_HALL = 'Lecture Hall',
  LABORATORY = 'Laboratory',
  OTHER = 'Campus Grounds'
}

export interface Post {
  id: string;
  type: ItemType;
  title: string;
  description: string;
  category: Category;
  location: Location;
  timestamp: number;
  imageUrl?: string;
  reporterId: string;
  status: 'ACTIVE' | 'RECOVERED' | 'ARCHIVED';
}

export interface Message {
  id: string;
  postId: string;
  senderId: string;
  receiverId: string;
  text: string;
  timestamp: number;
}

export interface UserSession {
  userId: string;
  displayName: string;
}
