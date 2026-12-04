import { FileText, RefreshCw, Search, Trash2, Upload } from 'lucide-react'
import { useCallback, useEffect, useRef, useState } from 'react'
import type { ChangeEvent, DragEvent } from 'react'
import { documentService } from '../services/documentService'
import type { DocumentRecord } from '../types/api'

export default function KnowledgeBasePage() {
  const [documents, setDocuments] = useState<DocumentRecord[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [error, setError] = useState('')
  const [uploadError, setUploadError] = useState('')
  const [uploadingName, setUploadingName] = useState('')
  const [dragging, setDragging] = useState(false)
  const fileInput = useRef<HTMLInputElement>(null)

  const loadDocuments = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      setDocuments(await documentService.list())
    } catch (reason) {
      setDocuments([])
      setError(reason instanceof Error ? reason.message : 'Unable to load documents.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    let active = true
    documentService.list()
      .then((items) => { if (active) setDocuments(items) })
      .catch((reason: unknown) => {
        if (active) setError(reason instanceof Error ? reason.message : 'Unable to load documents.')
      })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [loadDocuments])

  const uploadFile = async (file?: File) => {
    if (!file) return
    setUploadError('')
    setUploadingName(file.name)
    try {
      const created = await documentService.upload(file)
      setDocuments((current) => [created, ...current])
    } catch (reason) {
      setUploadError(reason instanceof Error ? reason.message : 'The document could not be uploaded.')
    } finally {
      setUploadingName('')
    }
  }

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    void uploadFile(event.target.files?.[0])
    event.currentTarget.value = ''
  }

  const handleDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault()
    setDragging(false)
    void uploadFile(event.dataTransfer.files[0])
  }

  const deleteDocument = async (document: DocumentRecord) => {
    if (!window.confirm(`Delete "${document.name}"?`)) return
    try {
      await documentService.remove(document.id)
      setDocuments((current) => current.filter((item) => item.id !== document.id))
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'The document could not be deleted.')
    }
  }

  const visibleDocuments = documents.filter((document) =>
    document.name.toLowerCase().includes(search.toLowerCase()),
  )

  return (
    <div className="page-stack knowledge-base-page">
      <div className="page-heading">
        <div>
          <p className="eyebrow">TRUSTRAG / KNOWLEDGE BASE</p>
          <h1>Knowledge Base</h1>
          <p className="page-description">Upload and manage documents used for evidence retrieval.</p>
        </div>
        <div className="page-actions">
          <button className="button button-primary" onClick={() => fileInput.current?.click()}>
            <Upload size={15} /> Upload document
          </button>
        </div>
      </div>

      <input
        ref={fileInput}
        className="visually-hidden"
        type="file"
        onChange={handleFileChange}
        aria-label="Choose a file"
      />

      <section
        className={`knowledge-upload${dragging ? ' dragging' : ''}`}
        onDragOver={(event) => { event.preventDefault(); setDragging(true) }}
        onDragLeave={() => setDragging(false)}
        onDrop={handleDrop}
      >
        <div className="knowledge-upload-icon"><Upload size={20} /></div>
        <div><strong>Upload knowledge documents</strong><p>Any file type · Previously uploaded documents remain available until deleted.</p></div>
        <button className="button button-secondary" onClick={() => fileInput.current?.click()} type="button">Browse files</button>
      </section>

      {(uploadError || uploadingName) && (
        uploadError
          ? <div className="inline-error" role="alert">{uploadError}</div>
          : <div className="inline-success" role="status"><span className="spinner" />Uploading {uploadingName}…</div>
      )}

      <section className="panel knowledge-table-panel">
        <div className="knowledge-toolbar">
          <div><h2>Uploaded documents</h2><p>{documents.length} document{documents.length === 1 ? '' : 's'}</p></div>
          <div className="knowledge-tools">
            <div className="search-field"><Search size={15} /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search documents" aria-label="Search documents" /></div>
            <button className="icon-button" onClick={() => void loadDocuments()} aria-label="Refresh documents"><RefreshCw size={15} /></button>
          </div>
        </div>

        {loading ? (
          <div className="knowledge-empty"><span className="spinner" /><strong>Loading documents…</strong></div>
        ) : visibleDocuments.length ? (
          <div className="knowledge-table">
            <div className="knowledge-table-head"><span>DOCUMENT</span><span>TYPE</span><span>STATUS</span><span>DETAILS</span><span /></div>
            {visibleDocuments.map((document) => (
              <article className="knowledge-row" key={document.id}>
                <div className="knowledge-document"><span className="file-icon"><FileText size={16} /></span><strong>{document.name}</strong></div>
                <span className="file-type-badge">{document.fileType}</span>
                <span className={`document-status ${document.status}`}><i />{document.status}</span>
                <span className="document-details">{document.pages ? `${document.pages} pages` : 'Pages unavailable'} · {document.chunks ? `${document.chunks} chunks` : 'Chunks unavailable'}</span>
                <button className="icon-button danger-hover" onClick={() => void deleteDocument(document)} aria-label={`Delete ${document.name}`}><Trash2 size={15} /></button>
              </article>
            ))}
          </div>
        ) : (
          <div className="knowledge-empty">
            <div className="empty-icon"><FileText size={21} /></div>
            <strong>{search ? 'No matching documents' : 'No documents uploaded'}</strong>
            <p>{search ? 'Try another document name.' : 'Upload a document to make it available for retrieval.'}</p>
          </div>
        )}
      </section>

      {error && <div className="inline-error" role="alert">{error}</div>}
    </div>
  )
}
