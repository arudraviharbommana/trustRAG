import { Info } from 'lucide-react'

interface IntegrationNoticeProps {
  children?: string
}

export default function IntegrationNotice({ children }: IntegrationNoticeProps) {
  return (
    <div className="integration-notice" role="status">
      <Info size={17} aria-hidden="true" />
      <span>{children ?? 'Connect a backend endpoint to load this data. No sample results are shown.'}</span>
    </div>
  )
}
