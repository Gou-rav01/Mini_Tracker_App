export type ItemStatus = 'pending' | 'done';

export interface Item {
  id: string;
  user_id: string;
  title: string;
  amount: number;
  status: ItemStatus;
  created_at: string;
}

export interface ItemInput {
  title: string;
  amount: number;
  status: ItemStatus;
}
