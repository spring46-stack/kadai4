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
        UserRecord & { created_at: string },
        Omit<UserRecord, 'github_id' | 'qiita_id' | 'x_id'> &
          Partial<Pick<UserRecord, 'github_id' | 'qiita_id' | 'x_id'>> & {
            created_at?: string
          }
      >
      skills: Table<{ id: number; name: string }, { id?: number; name: string }>
      user_skill: Table<
        { id: number; user_id: string; skill_id: number; created_at: string },
        {
          id?: number
          user_id: string
          skill_id: number
          created_at?: string
        }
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
      cleanup_expired_business_cards: {
        Args: { p_cutoff: string }
        Returns: {
          deleted_user_skill_count: number
          deleted_user_count: number
        }[]
      }
    }
    Enums: Record<string, never>
    CompositeTypes: Record<string, never>
  }
}
