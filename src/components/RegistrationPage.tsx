import { useEffect, useState } from 'react'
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
import { useForm, type SubmitHandler } from 'react-hook-form'
import { Link as RouterLink, useNavigate } from 'react-router-dom'
import { supabase } from '../supabase'

type RegistrationValues = {
  userId: string
  name: string
  description: string
  skillId: string
  githubId: string
  qiitaId: string
  xId: string
}

type SkillOption = {
  id: number
  name: string
}

type SkillsState =
  | { status: 'loading' }
  | { status: 'error'; message: string }
  | { status: 'ready'; options: SkillOption[] }

const socialIdPattern = /^[A-Za-z0-9_.-]+$/

export function RegistrationPage() {
  const navigate = useNavigate()
  const [skills, setSkills] = useState<SkillsState>(
    supabase
      ? { status: 'loading' }
      : {
          status: 'error',
          message:
            'Supabaseの設定がありません。.env.localに接続情報を設定してください。',
        },
  )
  const [submitError, setSubmitError] = useState<string | null>(null)
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegistrationValues>({
    defaultValues: {
      userId: '',
      name: '',
      description: '',
      skillId: '',
      githubId: '',
      qiitaId: '',
      xId: '',
    },
  })

  useEffect(() => {
    let active = true
    if (!supabase) return

    void (async () => {
      try {
        const { data, error } = await supabase
          .from('skills')
          .select('id, name')
          .order('name')
        if (!active) return
        if (error) {
          setSkills({
            status: 'error',
            message: `技術一覧を取得できませんでした: ${error.message}`,
          })
          return
        }
        setSkills({ status: 'ready', options: data ?? [] })
      } catch (cause: unknown) {
        if (!active) return
        setSkills({
          status: 'error',
          message:
            cause instanceof Error
              ? `技術一覧を取得できませんでした: ${cause.message}`
              : '技術一覧の取得中に予期しないエラーが発生しました。',
        })
      }
    })()

    return () => {
      active = false
    }
  }, [])

  const onSubmit: SubmitHandler<RegistrationValues> = async (values) => {
    setSubmitError(null)
    if (!supabase) {
      setSubmitError(
        'Supabaseの設定がありません。.env.localの接続情報を確認してください。',
      )
      return
    }

    try {
      const { error } = await supabase.rpc('register_business_card', {
        p_user_id: values.userId.trim(),
        p_name: values.name.trim(),
        p_description: values.description.trim(),
        p_skill_id: Number(values.skillId),
        p_github_id: values.githubId.trim() || null,
        p_qiita_id: values.qiitaId.trim() || null,
        p_x_id: values.xId.trim() || null,
      })

      if (error) {
        setSubmitError(
          error.code === '23505'
            ? 'このIDはすでに使われています。別のIDを入力してください。'
            : `名刺を登録できませんでした: ${error.message}`,
        )
        return
      }

      navigate('/', { state: { registeredUserId: values.userId.trim() } })
    } catch (cause: unknown) {
      setSubmitError(
        cause instanceof Error
          ? `名刺を登録できませんでした: ${cause.message}`
          : '名刺の登録中に予期しないエラーが発生しました。',
      )
    }
  }

  const isSkillsReady = skills.status === 'ready' && skills.options.length > 0

  return (
    <Container maxW="container.sm" py={{ base: 8, md: 12 }}>
      <Heading
        mb={{ base: 6, md: 8 }}
        textAlign="center"
        size={{ base: 'xl', md: '2xl' }}
      >
        名刺新規登録
      </Heading>

      <Box
        w="full"
        p={{ base: 5, md: 8 }}
        borderRadius="xl"
        bg="white"
        boxShadow="0 8px 28px rgba(35, 48, 73, 0.12)"
      >
        <form noValidate onSubmit={handleSubmit(onSubmit)}>
          <VStack align="stretch" gap={5}>
          <Field.Root required invalid={Boolean(errors.userId)}>
            <Field.Label>
              ID（好きな英単語） <Field.RequiredIndicator />
            </Field.Label>
            <Input
              placeholder="coffee"
              autoComplete="off"
              {...register('userId', {
                required: 'IDを入力してください。',
                setValueAs: (value: string) => value.trim(),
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
              <Field.ErrorText>{errors.userId.message}</Field.ErrorText>
            )}
          </Field.Root>

          <Field.Root required invalid={Boolean(errors.name)}>
            <Field.Label>
              お名前 <Field.RequiredIndicator />
            </Field.Label>
            <Input
              placeholder="テスト太郎"
              autoComplete="name"
              {...register('name', {
                required: '名前を入力してください。',
                validate: (value) =>
                  value.trim().length > 0 || '名前を入力してください。',
                maxLength: {
                  value: 100,
                  message: '名前は100文字以内で入力してください。',
                },
              })}
            />
            {errors.name && (
              <Field.ErrorText>{errors.name.message}</Field.ErrorText>
            )}
          </Field.Root>

          <Field.Root required invalid={Boolean(errors.description)}>
            <Field.Label>
              自己紹介 <Field.RequiredIndicator />
            </Field.Label>
            <Textarea
              minH="180px"
              resize="vertical"
              placeholder="<h1>HTMLタグも使えます</h1>"
              {...register('description', {
                required: '自己紹介を入力してください。',
                validate: (value) =>
                  value.trim().length > 0 || '自己紹介を入力してください。',
                maxLength: {
                  value: 5000,
                  message: '自己紹介は5000文字以内で入力してください。',
                },
              })}
            />
            {errors.description && (
              <Field.ErrorText>{errors.description.message}</Field.ErrorText>
            )}
          </Field.Root>

          <Field.Root required invalid={Boolean(errors.skillId)}>
            <Field.Label>
              好きな技術 <Field.RequiredIndicator />
            </Field.Label>
            <NativeSelect.Root>
              <NativeSelect.Field
                defaultValue=""
                disabled={!isSkillsReady}
                {...register('skillId', {
                  required: '技術を選択してください。',
                })}
              >
                <option value="" disabled>
                  {skills.status === 'loading'
                    ? '技術一覧を読み込み中...'
                    : '選択してください'}
                </option>
                {skills.status === 'ready' &&
                  skills.options.map((skill) => (
                    <option key={skill.id} value={skill.id}>
                      {skill.name}
                    </option>
                  ))}
              </NativeSelect.Field>
              <NativeSelect.Indicator />
            </NativeSelect.Root>
            {errors.skillId && (
              <Field.ErrorText>{errors.skillId.message}</Field.ErrorText>
            )}
          </Field.Root>

          {skills.status === 'error' && (
            <Alert.Root status="error" borderRadius="md">
              <Alert.Indicator />
              <Alert.Description>{skills.message}</Alert.Description>
            </Alert.Root>
          )}
          {skills.status === 'ready' && skills.options.length === 0 && (
            <Alert.Root status="error" borderRadius="md">
              <Alert.Indicator />
              <Alert.Description>
                技術が登録されていません。Supabaseのskillsテーブルを確認してください。
              </Alert.Description>
            </Alert.Root>
          )}

          <Field.Root invalid={Boolean(errors.githubId)}>
            <Field.Label>GitHub ID</Field.Label>
            <Input
              placeholder="octocat"
              autoComplete="off"
              {...register('githubId', {
                setValueAs: (value: string) => value.trim(),
                validate: (value) =>
                  !value || socialIdPattern.test(value) || 'GitHub IDの形式が不正です。',
                maxLength: {
                  value: 100,
                  message: 'GitHub IDは100文字以内で入力してください。',
                },
              })}
            />
            {errors.githubId && (
              <Field.ErrorText>{errors.githubId.message}</Field.ErrorText>
            )}
          </Field.Root>

          <Field.Root invalid={Boolean(errors.qiitaId)}>
            <Field.Label>Qiita ID</Field.Label>
            <Input
              placeholder="qiita_user"
              autoComplete="off"
              {...register('qiitaId', {
                setValueAs: (value: string) => value.trim(),
                validate: (value) =>
                  !value || socialIdPattern.test(value) || 'Qiita IDの形式が不正です。',
                maxLength: {
                  value: 100,
                  message: 'Qiita IDは100文字以内で入力してください。',
                },
              })}
            />
            {errors.qiitaId && (
              <Field.ErrorText>{errors.qiitaId.message}</Field.ErrorText>
            )}
          </Field.Root>

          <Field.Root invalid={Boolean(errors.xId)}>
            <Field.Label>X ID</Field.Label>
            <Input
              placeholder="x_user"
              autoComplete="off"
              {...register('xId', {
                setValueAs: (value: string) => value.trim(),
                validate: (value) =>
                  !value || socialIdPattern.test(value) || 'X IDの形式が不正です。',
                maxLength: {
                  value: 100,
                  message: 'X IDは100文字以内で入力してください。',
                },
              })}
            />
            {errors.xId && (
              <Field.ErrorText>{errors.xId.message}</Field.ErrorText>
            )}
          </Field.Root>

          {submitError && (
            <Alert.Root status="error" borderRadius="md">
              <Alert.Indicator />
              <Alert.Description>{submitError}</Alert.Description>
            </Alert.Root>
          )}

          <Button
            type="submit"
            colorPalette="teal"
            loading={isSubmitting}
            disabled={!isSkillsReady || isSubmitting}
          >
            登録する
          </Button>

          <Button asChild variant="ghost">
            <RouterLink to="/">トップへ戻る</RouterLink>
          </Button>
          <Text color="gray.500" fontSize="sm" textAlign="center">
            登録後はトップページへ移動します。
          </Text>
          </VStack>
        </form>
      </Box>
    </Container>
  )
}
