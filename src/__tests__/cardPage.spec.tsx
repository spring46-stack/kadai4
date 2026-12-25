import { ChakraProvider, defaultSystem } from '@chakra-ui/react'
import { fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { CardPage } from '../components/CardPage'
import { User } from '../models/User'
import { fetchBusinessCard } from '../services/cards'

vi.mock('../services/cards', () => ({
  fetchBusinessCard: vi.fn(),
}))

const mockedFetchBusinessCard = vi.mocked(fetchBusinessCard)

function renderCardPage(path: string) {
  return render(
    <ChakraProvider value={defaultSystem}>
      <MemoryRouter initialEntries={[path]}>
        <Routes>
          <Route path="/cards/:id" element={<CardPage />} />
          <Route path="/" element={<h1>ホーム画面</h1>} />
        </Routes>
      </MemoryRouter>
    </ChakraProvider>,
  )
}

describe('card route', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('displays the profile, skills, social links, and returns home', async () => {
    mockedFetchBusinessCard.mockResolvedValue({
      user: User.fromRecord({
        user_id: 'sample-id',
        name: 'テスト太郎',
        description: '<p>こんにちは</p>',
        github_id: 'github-user',
        qiita_id: 'qiita-user',
        x_id: 'x-user',
      }),
      skills: ['React'],
    })

    renderCardPage('/cards/sample-id')

    expect(
      await screen.findByRole('heading', { name: 'テスト太郎' }),
    ).toBeVisible()
    expect(screen.getByText('こんにちは')).toBeVisible()
    expect(screen.getByText('React')).toBeVisible()
    expect(screen.getByRole('link', { name: 'GitHubプロフィール' })).toHaveAttribute(
      'href',
      'https://github.com/github-user',
    )
    expect(screen.getByRole('link', { name: 'Qiitaプロフィール' })).toHaveAttribute(
      'href',
      'https://qiita.com/qiita-user',
    )
    expect(screen.getByRole('link', { name: 'Xプロフィール' })).toHaveAttribute(
      'href',
      'https://x.com/x-user',
    )
    expect(mockedFetchBusinessCard).toHaveBeenCalledWith('sample-id')
    fireEvent.click(screen.getByRole('link', { name: 'ホームに戻る' }))
    expect(await screen.findByRole('heading', { name: 'ホーム画面' })).toBeVisible()
  })

  it('shows a not-found message when the user does not exist', async () => {
    mockedFetchBusinessCard.mockResolvedValue(null)

    renderCardPage('/cards/missing-user')

    expect(
      await screen.findByText('該当する名刺が見つかりませんでした。'),
    ).toBeVisible()
  })
})
