import { lazy, Suspense } from 'react'
import {
  Box,
  Button,
  Container,
  Heading,
  Spinner,
  Text,
  VStack,
} from '@chakra-ui/react'
import { Link as RouterLink, Route, Routes } from 'react-router-dom'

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

function HomePage() {
  return (
    <Container maxW="container.md" py={{ base: 12, md: 20 }}>
      <VStack align="stretch" gap={6}>
        <Text color="teal.600" fontWeight="bold" letterSpacing="0.12em">
          DIGITAL BUSINESS CARD
        </Text>
        <Heading size="2xl">あなたのプロフィールを名刺に</Heading>
        <Text color="gray.600">
          URLからユーザーの紹介文やスキル、SNSアカウントを表示します。
        </Text>
        <Box display="flex" gap={3} flexWrap="wrap">
          <Button asChild colorPalette="teal">
            <RouterLink to="/cards/sample-id">サンプル名刺を見る</RouterLink>
          </Button>
          <Button asChild variant="outline" colorPalette="teal">
            <RouterLink to="/register">新規名刺登録</RouterLink>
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
        path="/register"
        element={
          <Suspense fallback={<Spinner role="status" aria-label="読み込み中" />}>
            <RegistrationPage />
          </Suspense>
        }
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
