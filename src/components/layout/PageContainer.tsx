import type { ComponentProps } from 'react'
import { Container } from '../ui'

type PageContainerProps = ComponentProps<typeof Container>

export function PageContainer(props: PageContainerProps) {
  return <Container {...props} />
}
