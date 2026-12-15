export interface Event {
  id: string;
  title: string;
  image: string;
  type: string;
  location: string;
  time: string;
  organizer?: string;
  link?: string;
  status?: 'pending' | 'approved' | 'rejected';
  submittedBy?: string;
  isPinned?: number;
}
