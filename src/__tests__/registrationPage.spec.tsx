import { ChakraProvider, defaultSystem } from '@chakra-ui/react'
import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import App from '../App'

const supabaseMocks = vi.hoisted(() => ({
  from: vi.fn(),
  rpc: vi.fn(),
  navigate: vi.fn(),
}))

vi.mock('../supabase', () => ({
  supabase: {
    from: supabaseMocks.from,
    rpc: supabaseMocks.rpc,
  },
}))

vi.mock('react-router-dom', async (importOriginal) => {
  const actual = await importOriginal<typeof import('react-router-dom')>()
  return {
    ...actual,
    useNavigate: () => supabaseMocks.navigate,
  }
})

function renderRegistrationPage() {
  return render(
    <ChakraProvider value={defaultSystem}>
      <MemoryRouter initialEntries={['/cards/register']}>
        <App />
      </MemoryRouter>
    </ChakraProvider>,
  )
}

function mockSkills() {
  const query = {
    select: vi.fn(),
    order: vi.fn().mockResolvedValue({
      data: [
        { id: 1, name: 'React' },
        { id: 2, name: 'TypeScript' },
      ],
      error: null,
    }),
  }
  query.select.mockReturnValue(query)
  supabaseMocks.from.mockReturnValue(query)
}

describe('registration page', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mockSkills()
    supabaseMocks.rpc.mockResolvedValue({ error: null })
  })

  it('renders the title and reports missing required fields', async () => {
    renderRegistrationPage()

    expect(
      await screen.findByRole('heading', { name: '名刺新規登録' }),
    ).toBeVisible()
    expect(await screen.findByRole('option', { name: 'React' })).toBeVisible()

    fireEvent.click(screen.getByRole('button', { name: '登録する' }))
    expect(await screen.findByText('IDを入力してください。')).toBeVisible()
    expect(screen.getByText('名前を入力してください。')).toBeVisible()
    expect(screen.getByText('自己紹介を入力してください。')).toBeVisible()
    expect(supabaseMocks.rpc).not.toHaveBeenCalled()
    expect(supabaseMocks.navigate).not.toHaveBeenCalled()

    fireEvent.change(screen.getByPlaceholderText('coffee'), {
      target: { value: 'coffee123' },
    })
    fireEvent.click(screen.getByRole('button', { name: '登録する' }))
    expect(
      await screen.findByText('IDは半角英字のみで入力してください。'),
    ).toBeVisible()
    expect(supabaseMocks.rpc).not.toHaveBeenCalled()
  })

  it('saves all fields and navigates home', async () => {
    renderRegistrationPage()
    await screen.findByRole('option', { name: 'React' })

    fireEvent.change(screen.getByPlaceholderText('coffee'), {
      target: { value: 'coffee' },
    })
    fireEvent.change(screen.getByPlaceholderText('テスト太郎'), {
      target: { value: 'テスト花子' },
    })
    fireEvent.change(
      screen.getByPlaceholderText('<h1>HTMLタグも使えます</h1>'),
      { target: { value: '<p>自己紹介です</p>' } },
    )
    fireEvent.change(screen.getByRole('combobox'), {
      target: { value: '1' },
    })
    fireEvent.change(screen.getByPlaceholderText('octocat'), {
      target: { value: 'octocat' },
    })
    fireEvent.change(screen.getByPlaceholderText('qiita_user'), {
      target: { value: 'qiita-user' },
    })
    fireEvent.change(screen.getByPlaceholderText('x_user'), {
      target: { value: 'x-user' },
    })
    fireEvent.click(screen.getByRole('button', { name: '登録する' }))

    await waitFor(() =>
      expect(supabaseMocks.navigate).toHaveBeenCalledWith('/', {
        state: { registeredUserId: 'coffee' },
      }),
    )
    expect(supabaseMocks.from).toHaveBeenCalledWith('skills')
    expect(supabaseMocks.rpc).toHaveBeenCalledWith(
      'register_business_card',
      {
        p_user_id: 'coffee',
        p_name: 'テスト花子',
        p_description: '<p>自己紹介です</p>',
        p_skill_id: 1,
        p_github_id: 'octocat',
        p_qiita_id: 'qiita-user',
        p_x_id: 'x-user',
      },
    )
  })

  it('registers successfully when optional social IDs are empty', async () => {
    renderRegistrationPage()
    await screen.findByRole('option', { name: 'React' })

    fireEvent.change(screen.getByPlaceholderText('coffee'), {
      target: { value: 'coffee' },
    })
    fireEvent.change(screen.getByPlaceholderText('テスト太郎'), {
      target: { value: 'テスト花子' },
    })
    fireEvent.change(
      screen.getByPlaceholderText('<h1>HTMLタグも使えます</h1>'),
      { target: { value: '<p>自己紹介です</p>' } },
    )
    fireEvent.change(screen.getByRole('combobox'), {
      target: { value: '1' },
    })
    fireEvent.click(screen.getByRole('button', { name: '登録する' }))

    await waitFor(() =>
      expect(supabaseMocks.rpc).toHaveBeenCalledWith(
        'register_business_card',
        expect.objectContaining({
          p_github_id: null,
          p_qiita_id: null,
          p_x_id: null,
        }),
      ),
    )
    await waitFor(() =>
      expect(supabaseMocks.navigate).toHaveBeenCalledWith('/', {
        state: { registeredUserId: 'coffee' },
      }),
    )
  })
})
