export type UserRecord = {
  user_id: string
  name: string
  description: string
  github_id: string | null
  qiita_id: string | null
  x_id: string | null
}

export type SocialLink = {
  service: 'GitHub' | 'Qiita' | 'X'
  url: string
}

function profileUrl(baseUrl: string, id: string | null): string | null {
  const normalizedId = id?.trim().replace(/^@/, '')
  return normalizedId ? `${baseUrl}${encodeURIComponent(normalizedId)}` : null
}

export class User {
  readonly userId: string
  readonly name: string
  readonly description: string
  readonly socialLinks: SocialLink[]

  private constructor(record: UserRecord) {
    this.userId = record.user_id
    this.name = record.name
    this.description = record.description
    this.socialLinks = [
      {
        service: 'GitHub',
        url: profileUrl('https://github.com/', record.github_id),
      },
      {
        service: 'Qiita',
        url: profileUrl('https://qiita.com/', record.qiita_id),
      },
      {
        service: 'X',
        url: profileUrl('https://x.com/', record.x_id),
      },
    ].filter((link): link is SocialLink => link.url !== null)
  }

  static fromRecord(record: UserRecord): User {
    return new User(record)
  }
}
