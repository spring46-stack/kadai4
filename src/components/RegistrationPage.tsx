import {
  Alert,
  Box,
  Button,
  Container,
  Field,
  Heading,
  Input,
  NativeSelect,
  Text,
  Textarea,
  VStack,
} from '@chakra-ui/react'
import { Link as RouterLink } from 'react-router-dom'

export function RegistrationPage() {
  return (
    <Container maxW="container.sm" py={{ base: 8, md: 12 }}>
      <Heading
        mb={{ base: 6, md: 8 }}
        textAlign="center"
        size={{ base: 'xl', md: '2xl' }}
      >
        新規名刺登録
      </Heading>

      <Box
        as="form"
        w="full"
        p={{ base: 5, md: 8 }}
        borderRadius="xl"
        bg="white"
        boxShadow="0 8px 28px rgba(35, 48, 73, 0.12)"
        onSubmit={(event) => event.preventDefault()}
      >
        <VStack align="stretch" gap={5}>
          <Field.Root>
            <Field.Label>好きな英単語</Field.Label>
            <Input placeholder="coffee" autoComplete="off" />
          </Field.Root>

          <Field.Root required>
            <Field.Label>
              お名前 <Field.RequiredIndicator />
            </Field.Label>
            <Input placeholder="テスト太郎" autoComplete="name" />
          </Field.Root>

          <Field.Root required>
            <Field.Label>
              自己紹介 <Field.RequiredIndicator />
            </Field.Label>
            <Textarea
              minH="180px"
              resize="vertical"
              placeholder={'<h1>HTMLタグも使えます</h1>'}
            />
          </Field.Root>

          <Field.Root required>
            <Field.Label>
              好きな技術 <Field.RequiredIndicator />
            </Field.Label>
            <NativeSelect.Root>
              <NativeSelect.Field defaultValue="">
                <option value="" disabled>
                  選択してください
                </option>
                <option value="React">React</option>
                <option value="TypeScript">TypeScript</option>
                <option value="GitHub">GitHub</option>
              </NativeSelect.Field>
              <NativeSelect.Indicator />
            </NativeSelect.Root>
          </Field.Root>

          <Field.Root>
            <Field.Label>GitHub ID</Field.Label>
            <Input placeholder="octocat" autoComplete="off" />
          </Field.Root>

          <Field.Root>
            <Field.Label>Qiita ID</Field.Label>
            <Input placeholder="qiita_user" autoComplete="off" />
          </Field.Root>

          <Field.Root>
            <Field.Label>X ID</Field.Label>
            <Input placeholder="x_user" autoComplete="off" />
          </Field.Root>

          <Alert.Root status="info" borderRadius="md">
            <Alert.Indicator />
            <Alert.Description>
              この画面はデザイン確認用です。入力内容は保存されません。
            </Alert.Description>
          </Alert.Root>

          <Button type="submit" colorPalette="teal" disabled>
            登録する（保存機能は未実装）
          </Button>

          <Button asChild variant="ghost">
            <RouterLink to="/">トップへ戻る</RouterLink>
          </Button>
          <Text color="gray.500" fontSize="sm" textAlign="center">
            登録にはまだ対応していません
          </Text>
        </VStack>
      </Box>
    </Container>
  )
}
