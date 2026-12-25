import { ChakraProvider, defaultSystem } from '@chakra-ui/react'
import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it } from 'vitest'
import App from '../App'

describe('registration page', () => {
  it('shows the reference form and makes it clear that saving is unavailable', async () => {
    render(
      <ChakraProvider value={defaultSystem}>
        <MemoryRouter initialEntries={['/register']}>
          <App />
        </MemoryRouter>
      </ChakraProvider>,
    )

    expect(
      await screen.findByRole('heading', { name: '新規名刺登録' }),
    ).toBeVisible()
    expect(screen.getByLabelText('好きな英単語')).toHaveAttribute(
      'placeholder',
      'coffee',
    )
    expect(screen.getByLabelText(/お名前/)).toBeRequired()
    expect(screen.getByLabelText(/自己紹介/)).toBeRequired()
    expect(
      screen.getByRole('button', { name: '登録する（保存機能は未実装）' }),
    ).toBeDisabled()
  })
})
