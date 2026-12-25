import { ChakraProvider, defaultSystem } from '@chakra-ui/react'
import { render, screen } from '@testing-library/react'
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
        </Routes>
      </MemoryRouter>
    </ChakraProvider>,
  )
}

describe('card route', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('loads the user selected by the URL and displays the card', async () => {
    mockedFetchBusinessCard.mockResolvedValue({
      user: User.fromRecord({
        user_id: 'sample-id',
        name: 'テスト太郎',
        description: '<p>こんにちは</p>',
        github_id: null,
        qiita_id: null,
        x_id: null,
      }),
      skills: ['React'],
    })

    renderCardPage('/cards/sample-id')

    expect(
      await screen.findByRole('heading', { name: 'テスト太郎' }),
    ).toBeVisible()
    expect(mockedFetchBusinessCard).toHaveBeenCalledWith('sample-id')
  })

  it('shows a not-found message when the user does not exist', async () => {
    mockedFetchBusinessCard.mockResolvedValue(null)

    renderCardPage('/cards/missing-user')

    expect(
      await screen.findByText('該当する名刺が見つかりませんでした。'),
    ).toBeVisible()
  })
})
