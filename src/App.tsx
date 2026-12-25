import { lazy, Suspense } from 'react'
import {
  Alert,
  Box,
  Button,
  Container,
  Field,
  Heading,
  Input,
  Spinner,
  Text,
  VStack,
} from '@chakra-ui/react'
import { useForm, type SubmitHandler } from 'react-hook-form'
import {
  Link as RouterLink,
  Navigate,
  Route,
  Routes,
  useLocation,
  useNavigate,
} from 'react-router-dom'

const CardPage = lazy(() =>
  import('./components/CardPage').then(({ CardPage: page }) => ({
    default: page,
  })),
)
const RegistrationPage = lazy(() =>
  import('./components/RegistrationPage').then(({ RegistrationPage: page }) => ({
    default: page,
  })),
)

type SearchValues = {
  userId: string
}

function HomePage() {
  const { state } = useLocation()
  const navigate = useNavigate()
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<SearchValues>()
  const registeredUserId =
    typeof state === 'object' &&
    state !== null &&
    'registeredUserId' in state &&
    typeof state.registeredUserId === 'string'
      ? state.registeredUserId
      : null
  const onSubmit: SubmitHandler<SearchValues> = ({ userId }) => {
    navigate(`/cards/${encodeURIComponent(userId.trim())}`)
  }

  return (
    <Container maxW="container.md" py={{ base: 12, md: 20 }}>
      <VStack align="stretch" gap={6}>
        {registeredUserId && (
          <Alert.Root status="success" borderRadius="xl">
            <Alert.Indicator />
            <Alert.Content>
              <Alert.Title>名刺を登録しました</Alert.Title>
              <Alert.Description>
                <RouterLink to={`/cards/${encodeURIComponent(registeredUserId)}`}>
                  登録した名刺を見る
                </RouterLink>
              </Alert.Description>
            </Alert.Content>
          </Alert.Root>
        )}
        <Text color="teal.600" fontWeight="bold" letterSpacing="0.12em">
          DIGITAL BUSINESS CARD
        </Text>
        <Heading size="2xl">あなたのプロフィールを名刺に</Heading>
        <Text color="gray.600">
          URLからユーザーの紹介文やスキル、SNSアカウントを表示します。
        </Text>
        <form onSubmit={handleSubmit(onSubmit)} noValidate>
          <VStack align="stretch" gap={3}>
            <Field.Root required invalid={Boolean(errors.userId)}>
              <Field.Label>
                ID <Field.RequiredIndicator />
              </Field.Label>
              <Input
                placeholder="coffee"
                autoComplete="off"
                {...register('userId', {
                  setValueAs: (value: string) => value.trim(),
                  required: 'IDを入力してください。',
                  pattern: {
                    value: /^[A-Za-z]+$/,
                    message: 'IDは半角英字のみで入力してください。',
                  },
                  maxLength: {
                    value: 32,
                    message: 'IDは32文字以内で入力してください。',
                  },
                })}
              />
              {errors.userId && (
                <Field.ErrorText role="alert">
                  {errors.userId.message}
                </Field.ErrorText>
              )}
            </Field.Root>
            <Button type="submit" colorPalette="teal" alignSelf="start">
              IDで名刺を検索
            </Button>
          </VStack>
        </form>
        <Box display="flex" gap={3} flexWrap="wrap">
          <Button asChild colorPalette="teal">
            <RouterLink to="/cards/sample-id">サンプル名刺を見る</RouterLink>
          </Button>
          <Button asChild variant="outline" colorPalette="teal">
            <RouterLink to="/cards/register">新規登録はこちら</RouterLink>
          </Button>
        </Box>
      </VStack>
    </Container>
  )
}

function NotFoundPage() {
  return (
    <Container maxW="container.md" py={16}>
      <VStack align="stretch" gap={4}>
        <Heading size="lg">ページが見つかりません</Heading>
        <Button asChild alignSelf="start" variant="outline">
          <RouterLink to="/">トップへ戻る</RouterLink>
        </Button>
      </VStack>
    </Container>
  )
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route
        path="/cards/register"
        element={
          <Suspense fallback={<Spinner role="status" aria-label="読み込み中" />}>
            <RegistrationPage />
          </Suspense>
        }
      />
      <Route
        path="/register"
        element={<Navigate to="/cards/register" replace />}
      />
      <Route
        path="/cards/:id"
        element={
          <Suspense fallback={<Spinner role="status" aria-label="読み込み中" />}>
            <CardPage />
          </Suspense>
        }
      />
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  )
}
