export interface Member {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  membershipDate: Date;
  membershipType: 'regular' | 'premium' | 'student';
  status: 'active' | 'suspended' | 'expired';
  borrowingHistory?: BorrowingRecord[];
}

export interface BorrowingRecord {
  bookId: string;
  bookTitle: string;
  borrowDate: Date;
  returnDate?: Date;
  dueDate: Date;
  status: 'borrowed' | 'returned' | 'overdue';
}