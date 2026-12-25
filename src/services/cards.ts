import { User } from '../models/User'
import { supabase } from '../supabase'

export type BusinessCardData = {
  user: User
  skills: string[]
}

export async function fetchBusinessCard(
  userId: string,
): Promise<BusinessCardData | null> {
  if (!supabase) {
    throw new Error(
      'Supabaseの設定がありません。.env.localに接続情報を設定してください。',
    )
  }

  const { data: userRecord, error: userError } = await supabase
    .from('users')
    .select('user_id, name, description, github_id, qiita_id, x_id')
    .eq('user_id', userId)
    .maybeSingle()

  if (userError) {
    throw new Error(`ユーザー情報を取得できませんでした: ${userError.message}`)
  }

  if (!userRecord) {
    return null
  }

  const { data: userSkills, error: userSkillsError } = await supabase
    .from('user_skill')
    .select('skill_id')
    .eq('user_id', userId)

  if (userSkillsError) {
    throw new Error(`スキル情報を取得できませんでした: ${userSkillsError.message}`)
  }

  const skillIds = (userSkills ?? []).map(({ skill_id }) => skill_id)
  if (skillIds.length === 0) {
    return { user: User.fromRecord(userRecord), skills: [] }
  }

  const { data: skills, error: skillsError } = await supabase
    .from('skills')
    .select('id, name')
    .in('id', skillIds)

  if (skillsError) {
    throw new Error(`スキル名を取得できませんでした: ${skillsError.message}`)
  }

  return {
    user: User.fromRecord(userRecord),
    skills: (skills ?? []).map(({ name }) => name),
  }
}
