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
    Functions: {
      register_business_card: {
        Args: {
          p_user_id: string
          p_name: string
          p_description: string
          p_skill_id: number
          p_github_id?: string | null
          p_qiita_id?: string | null
          p_x_id?: string | null
        }
        Returns: undefined
      }
    }
    Enums: Record<string, never>
    CompositeTypes: Record<string, never>
  }
}
