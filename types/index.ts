export type Difficulty = 'Easy' | 'Medium' | 'Hard';
export type Topic = 'Array' | 'String' | 'LinkedList' | 'Tree' | 'Graph' | 'DP' | 'Backtracking' | 'Greedy' | 'BinarySearch' | 'Stack' | 'Queue' | 'Heap' | 'Trie' | 'Math' | 'Other';

export interface UserStatus {
  done: boolean;
  solveCount: number; 
  notes: string;
  lastSolved?: string; 
}

export interface DSAProblem {
  id: string;
  title: string;
  link: string;
  difficulty: Difficulty;
  topic: Topic;
  addedBy: string;
  addedAt: string;
  statuses: {
    Badsha: UserStatus;
    Gourav: UserStatus;
  };
}

export interface AppData {
  problems: DSAProblem[];
  lastUpdated: string;
}

export type UserName = 'Badsha' | 'Gourav';

export interface AuthUser {
  name: UserName;
}
