import { ChakraProvider, defaultSystem } from '@chakra-ui/react'
import { fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import App from '../App'
import { fetchBusinessCard } from '../services/cards'

vi.mock('../services/cards', () => ({
  fetchBusinessCard: vi.fn(),
}))

const mockedFetchBusinessCard = vi.mocked(fetchBusinessCard)

function renderApp() {
  return render(
    <ChakraProvider value={defaultSystem}>
      <MemoryRouter initialEntries={['/']}>
        <App />
      </MemoryRouter>
    </ChakraProvider>,
  )
}

describe('home page search', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mockedFetchBusinessCard.mockResolvedValue(null)
  })

  it('requires an ID before searching', async () => {
    renderApp()

    expect(screen.getByRole('textbox', { name: 'ID' })).toBeVisible()
    fireEvent.click(screen.getByRole('button', { name: 'IDで名刺を検索' }))

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'IDを入力してください。',
    )
    expect(mockedFetchBusinessCard).not.toHaveBeenCalled()
  })

  it('omits the introductory headline and description', () => {
    renderApp()

    expect(
      screen.queryByRole('heading', { name: 'あなたのプロフィールを名刺に' }),
    ).not.toBeInTheDocument()
    expect(
      screen.queryByText(
        'URLからユーザーの紹介文やスキル、SNSアカウントを表示します。',
      ),
    ).not.toBeInTheDocument()
  })

  it('opens the card matching the entered ID', async () => {
    renderApp()

    fireEvent.change(screen.getByPlaceholderText('coffee'), {
      target: { value: 'coffee' },
    })
    fireEvent.click(screen.getByRole('button', { name: 'IDで名刺を検索' }))

    expect(
      await screen.findByText('該当する名刺が見つかりませんでした。'),
    ).toBeVisible()
    expect(mockedFetchBusinessCard).toHaveBeenCalledWith('coffee')
  })

  it('opens the registration page from the registration link', async () => {
    renderApp()

    fireEvent.click(screen.getByRole('link', { name: '新規登録はこちら' }))

    expect(
      await screen.findByRole('heading', { name: '名刺新規登録' }),
    ).toBeVisible()
  })
})
