import { useEffect, useState } from 'react'
import {
  Alert,
  Button,
  Container,
  Spinner,
  Text,
  VStack,
} from '@chakra-ui/react'
import { Link as RouterLink, useParams } from 'react-router-dom'
import { BusinessCard } from './BusinessCard'
import {
  fetchBusinessCard,
  type BusinessCardData,
} from '../services/cards'

type CardState =
  | { id: string; status: 'loading' }
  | { id: string; status: 'not-found' }
  | { id: string; status: 'error'; message: string }
  | { id: string; status: 'loaded'; card: BusinessCardData }

export function CardPage() {
  const { id } = useParams<{ id: string }>()
  const [state, setState] = useState<CardState>({
    id: id ?? '',
    status: 'loading',
  })

  useEffect(() => {
    let active = true
    if (!id) return

    void fetchBusinessCard(id)
      .then((result) => {
        if (!active) return
        setState(
          result
            ? { id, status: 'loaded', card: result }
            : { id, status: 'not-found' },
        )
      })
      .catch((cause: unknown) => {
        if (!active) return
        setState({
          id,
          status: 'error',
          message:
            cause instanceof Error
              ? cause.message
              : '名刺の読み込み中に予期しないエラーが発生しました。',
        })
      })

    return () => {
      active = false
    }
  }, [id])

  const displayState: CardState = !id
    ? { id: '', status: 'error', message: 'ユーザーIDが指定されていません。' }
    : state.id === id
      ? state
      : { id, status: 'loading' }

  return (
    <Container maxW="container.md" py={{ base: 8, md: 16 }}>
      <VStack align="stretch" gap={6}>
        <Button asChild alignSelf="start" variant="outline">
          <RouterLink to="/">ホームに戻る</RouterLink>
        </Button>
        {displayState.status === 'loading' ? (
          <VStack py={20} gap={4} role="status" aria-label="名刺を読み込み中">
            <Spinner size="xl" color="teal.500" />
            <Text color="gray.600">名刺を読み込んでいます...</Text>
          </VStack>
        ) : displayState.status === 'error' ? (
          <Alert.Root status="error" borderRadius="xl">
            <Alert.Indicator />
            <Alert.Content>
              <Alert.Title>名刺を表示できません</Alert.Title>
              <Alert.Description>{displayState.message}</Alert.Description>
            </Alert.Content>
          </Alert.Root>
        ) : displayState.status === 'not-found' ? (
          <Alert.Root status="error" borderRadius="xl">
            <Alert.Indicator />
            <Alert.Content>
              <Alert.Title>名刺が見つかりません</Alert.Title>
              <Alert.Description>
                該当する名刺が見つかりませんでした。
              </Alert.Description>
            </Alert.Content>
          </Alert.Root>
        ) : (
          <BusinessCard card={displayState.card} />
        )}
      </VStack>
    </Container>
  )
}
