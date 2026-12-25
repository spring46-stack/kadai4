import {
  Box,
  Heading,
  Link,
  Text,
  VStack,
} from '@chakra-ui/react'
import DOMPurify from 'dompurify'
import { FaGithub } from 'react-icons/fa'
import { SiQiita, SiX } from 'react-icons/si'
import type { BusinessCardData } from '../services/cards'

const socialIcons = {
  GitHub: FaGithub,
  Qiita: SiQiita,
  X: SiX,
}

type BusinessCardProps = {
  card: BusinessCardData
}

export function BusinessCard({ card }: BusinessCardProps) {
  const safeDescription = DOMPurify.sanitize(card.user.description, {
    ALLOWED_TAGS: ['h1', 'h2', 'h3', 'p', 'a', 'ul', 'ol', 'li', 'strong', 'em', 'br'],
    ALLOWED_ATTR: ['href'],
  })

  return (
    <Box
      as="article"
      w="full"
      maxW="sm"
      mx="auto"
      p={{ base: 6, md: 7 }}
      borderRadius="lg"
      borderWidth="1px"
      borderColor="gray.100"
      bg="white"
      boxShadow="0 4px 12px rgba(24, 37, 61, 0.12)"
    >
      <VStack align="stretch" gap={4}>
        <Box>
          <Heading size="xl">
            {card.user.name}
          </Heading>
        </Box>

        <Box>
          <Heading mb={1} size="md">
            自己紹介
          </Heading>
          <Box
            className="user-description"
            color="gray.700"
            lineHeight="1.5"
            dangerouslySetInnerHTML={{ __html: safeDescription }}
          />
        </Box>

        <Box>
          <Heading mb={1} size="md">
            好きな技術
          </Heading>
          {card.skills.length > 0 ? (
            <Text color="gray.800">{card.skills.join(', ')}</Text>
          ) : (
            <Text color="gray.500">スキルは登録されていません。</Text>
          )}
        </Box>

        {card.user.socialLinks.length > 0 && (
          <Box display="flex" justifyContent="space-between" maxW="250px" pt={1}>
              {card.user.socialLinks.map(({ service, url }) => {
                const Icon = socialIcons[service]
                return (
                  <Link
                    key={service}
                    href={url}
                    target="_blank"
                    rel="noreferrer"
                    aria-label={`${service}プロフィール`}
                    display="flex"
                    w="42px"
                    h="42px"
                    alignItems="center"
                    justifyContent="center"
                    borderRadius="sm"
                    bg="gray.900"
                    color="white"
                    fontSize="23px"
                    _hover={{ bg: 'teal.700' }}
                  >
                    <Icon aria-hidden="true" />
                  </Link>
                )
              })}
          </Box>
        )}
      </VStack>
    </Box>
  )
}
