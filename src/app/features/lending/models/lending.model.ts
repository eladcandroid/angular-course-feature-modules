export interface Lending {
  id: string;
  memberId: string;
  memberName: string;
  bookId: string;
  bookTitle: string;
  borrowDate: Date;
  dueDate: Date;
  returnDate?: Date;
  status: 'active' | 'returned' | 'overdue';
  fine?: number;
}