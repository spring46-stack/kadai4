import { createElement } from 'react'
import { describe, expect, it } from 'vitest'
import { screen } from '@testing-library/react'
import { BusinessCard } from '../components/BusinessCard'
import { User } from '../models/User'
import { renderWithChakra } from './test-utils'

function add(left: number, right: number): number {
  return left + right
}

describe('sample function', () => {
  it('adds two numbers', () => {
    expect(add(2, 3)).toBe(5)
  })

  it('creates profile URLs only for registered social accounts', () => {
    const user = User.fromRecord({
      user_id: 'sample-id',
      name: 'テスト太郎',
      description: '',
      github_id: 'octocat',
      qiita_id: null,
      x_id: '@test_user',
    })

    expect(user.socialLinks).toEqual([
      { service: 'GitHub', url: 'https://github.com/octocat' },
      { service: 'X', url: 'https://x.com/test_user' },
    ])
  })
})

describe('sample component', () => {
  it('shows a card, its skills, and only the registered social links', () => {
    const card = {
      user: User.fromRecord({
        user_id: 'sample-id',
        name: 'テスト太郎',
        description: '<h1>テスト太郎の自己紹介</h1>',
        github_id: 'octocat',
        qiita_id: null,
        x_id: null,
      }),
      skills: ['React'],
    }

    renderWithChakra(createElement(BusinessCard, { card }))

    expect(screen.getByRole('heading', { name: 'テスト太郎' })).toBeVisible()
    expect(screen.getByText('React')).toBeVisible()
    expect(
      screen.getByRole('link', { name: 'GitHubプロフィール' }),
    ).toHaveAttribute('href', 'https://github.com/octocat')
    expect(
      screen.queryByRole('link', { name: 'Qiitaプロフィール' }),
    ).not.toBeInTheDocument()
    expect(
      screen.queryByRole('link', { name: 'Xプロフィール' }),
    ).not.toBeInTheDocument()
  })

  it('sanitizes unsafe HTML from the introduction', () => {
    const card = {
      user: User.fromRecord({
        user_id: 'sample-id',
        name: 'テスト太郎',
        description: '<h1>紹介</h1><img src=x onerror=alert(1)>',
        github_id: null,
        qiita_id: null,
        x_id: null,
      }),
      skills: [],
    }

    const { container } = renderWithChakra(
      createElement(BusinessCard, { card }),
    )

    expect(container.querySelector('.user-description h1')).toHaveTextContent(
      '紹介',
    )
    expect(container.querySelector('.user-description img')).toBeNull()
  })
})
