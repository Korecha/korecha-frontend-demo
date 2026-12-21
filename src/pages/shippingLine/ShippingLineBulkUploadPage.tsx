import { useState } from 'react'
import { bulkUploadShippingLineContainers } from '../../api/shippingLine'
import { isApproved, useAuth } from '../../auth/AuthContext'
import { Alert } from '../../components/ui/Alert'
import { Button } from '../../components/ui/Button'
import { Card } from '../../components/ui/Card'
import { PageHeader } from '../../components/ui/PageHeader'

const TEMPLATE =
  'containerNumber,size,type,status,locationLabel,shippingLineCode,sealNumber,lastFreeDay\n' +
  'MSKU1234567,FORTY_FT,DRY,AT_PORT,Port of Djibouti,MSK,SEAL-1,2026-12-30\n'

export function ShippingLineBulkUploadPage() {
  const { memberProfile } = useAuth()
  const approved = isApproved(memberProfile)
  const [error, setError] = useState('')
  const [result, setResult] = useState<{ created: number; failed: { row: number; error: string }[] } | null>(null)

  return (
    <div>
      <PageHeader title="Bulk upload" description="CSV rows are stored on this shipping line only." />
      {!approved && (
        <Alert variant="warning">Bulk upload stays closed until a platform admin approves this account.</Alert>
      )}
      {error && <Alert>{error}</Alert>}
      {approved && (
      <Card>
        <Button
          variant="secondary"
          onClick={() => {
            const blob = new Blob([TEMPLATE], { type: 'text/csv' })
            const url = URL.createObjectURL(blob)
            const a = document.createElement('a')
            a.href = url
            a.download = 'shipping-line-containers.csv'
            a.click()
            URL.revokeObjectURL(url)
          }}
        >
          Download template
        </Button>
        <input
          className="mt-4 block"
          type="file"
          accept=".csv,text/csv"
          onChange={(e) => {
            const file = e.target.files?.[0]
            if (!file) return
            bulkUploadShippingLineContainers(file)
              .then((res) => setResult(res.data))
              .catch((err) => setError(err instanceof Error ? err.message : 'Upload failed'))
          }}
        />
        {result && (
          <p className="mt-3 text-sm text-slate-600">
            Created {result.created}. Failed {result.failed.length}.
          </p>
        )}
      </Card>
      )}
    </div>
  )
}
