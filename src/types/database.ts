import type { UserRecord } from '../models/User'

type Table<Row, Insert, Update = Partial<Insert>> = {
  Row: Row
  Insert: Insert
  Update: Update
  Relationships: []
}

export type Database = {
  public: {
    Tables: {
      users: Table<
        UserRecord,
        Omit<UserRecord, 'github_id' | 'qiita_id' | 'x_id'> &
          Partial<Pick<UserRecord, 'github_id' | 'qiita_id' | 'x_id'>>
      >
      skills: Table<{ id: number; name: string }, { id?: number; name: string }>
      user_skill: Table<
        { id: number; user_id: string; skill_id: number },
        { id?: number; user_id: string; skill_id: number }
      >
    }
    Views: Record<string, never>
    Functions: Record<string, never>
    Enums: Record<string, never>
    CompositeTypes: Record<string, never>
  }
}
