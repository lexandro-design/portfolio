import { AiPage } from '@/components/ai/AiPage'
import { aiMeta } from '@/lib/routes'

export const metadata = aiMeta('ru')

export default function Page() {
  return <AiPage locale="ru" />
}
