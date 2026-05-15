/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type Category = 'Story' | 'Science' | 'History' | 'Languages';

export interface Book {
  id: string;
  title: string;
  author: string;
  category: Category;
  summary: string;
  coverUrl: string;
  availableCount: number;
  totalCount: number;
  rating: number;
  reviews: Review[];
}

export interface Review {
  id: string;
  studentName: string;
  rating: number;
  comment: string;
  date: string;
}

export interface Transaction {
  id: string;
  bookId: string;
  studentId: string;
  studentName: string;
  borrowDate: string;
  returnDate: string;
  status: 'Issued' | 'Returned';
}

export interface StudentStats {
  id: string;
  name: string;
  class: string;
  booksRead: number;
  pagesRead: number;
}

export const INITIAL_BOOKS: Book[] = [
  {
    id: 'B001',
    title: 'The Secret of the Whispering Woods',
    author: 'A. K. Narayan',
    category: 'Story',
    summary: 'A group of village children discover a hidden portal in the ancient woods bordering their school. A tale of bravery and friendship.',
    coverUrl: 'https://images.unsplash.com/photo-1544947950-fa07a98d237f?q=80&w=300&auto=format&fit=crop',
    availableCount: 3,
    totalCount: 5,
    rating: 4.5,
    reviews: [
      { id: 'R1', studentName: 'Aditi', rating: 5, comment: 'Very exciting story!', date: '2024-03-15' }
    ]
  },
  {
    id: 'B002',
    title: 'Wonders of the Solar System',
    author: 'Dr. Sarita Rao',
    category: 'Science',
    summary: 'An illustrated guide to our planets, moons, and the vast universe beyond. Perfect for young aspiring astronauts.',
    coverUrl: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?q=80&w=300&auto=format&fit=crop',
    availableCount: 2,
    totalCount: 2,
    rating: 4.8,
    reviews: []
  },
  {
    id: 'B003',
    title: 'Karnataka: A Royal Heritage',
    author: 'V. S. Hegde',
    category: 'History',
    summary: 'Traversing the majestic empires of the Vijayanagara and Hoysalas through architectural wonders and folklore.',
    coverUrl: 'https://images.unsplash.com/photo-1600850056064-a8b380df8395?q=80&w=300&auto=format&fit=crop',
    availableCount: 0,
    totalCount: 2,
    rating: 4.2,
    reviews: []
  },
  {
    id: 'B004',
    title: 'Simple Science Experiments',
    author: 'Rahul Verma',
    category: 'Science',
    summary: 'Make a volcano at home or understand why air has weight. Fun experiments using everyday kitchen items.',
    coverUrl: 'https://images.unsplash.com/photo-1532094349884-543bc11b234d?q=80&w=300&auto=format&fit=crop',
    availableCount: 4,
    totalCount: 4,
    rating: 4.0,
    reviews: []
  }
];

export const INITIAL_LEADERBOARD: StudentStats[] = [
  { id: 'S001', name: 'Ravi Kumar', class: '8th A', booksRead: 12, pagesRead: 1450 },
  { id: 'S002', name: 'Priya M.', class: '7th B', booksRead: 10, pagesRead: 1100 },
  { id: 'S003', name: 'Darshan S.', class: '9th C', booksRead: 9, pagesRead: 1280 },
  { id: 'S004', name: 'Megha Rao', class: '8th B', booksRead: 7, pagesRead: 850 },
  { id: 'S005', name: 'Arjun V.', class: '6th A', booksRead: 5, pagesRead: 600 },
];
