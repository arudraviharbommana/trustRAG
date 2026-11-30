import { FileText, MoreHorizontal, RefreshCw, Search, Trash2, Upload } from 'lucide-react'
import { useCallback, useEffect, useRef, useState } from 'react'
import type { DragEvent } from 'react'
import { useSearchParams } from 'react-router-dom'
import IntegrationNotice from '../components/common/IntegrationNotice'
import PageHeading from '../components/common/PageHeading'
import { documentService } from '../services/documentService'
import type { DocumentRecord } from '../types/api'

function getFileType(fileName: string): DocumentRecord['fileType'] | undefined {
  const extension = fileName.split('.').pop()?.toLowerCase()
  if (extension === 'pdf') return 'PDF'
  if (extension === 'docx') return 'DOCX'
  if (extension === 'pptx') return 'PPTX'
  return undefined
}

export default function Documents() {
  const [documents, setDocuments] = useState<DocumentRecord[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [uploadError, setUploadError] = useState('')
  const [uploading, setUploading] = useState(false)
  const [uploadingName, setUploadingName] = useState('')
  const [selectedDocument, setSelectedDocument] = useState<DocumentRecord | null>(null)
  const [searchParams, setSearchParams] = useSearchParams()
  const search = searchParams.get('search') ?? ''
  const [fileType, setFileType] = useState('all')
  const [sortOrder, setSortOrder] = useState('newest')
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
        if (active) {
          setDocuments([])
          setError(reason instanceof Error ? reason.message : 'Unable to load documents.')
        }
      })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [])

  const uploadFile = async (file?: File) => {
    if (!file) return
    if (!getFileType(file.name)) {
      setUploadError(`"${file.name}" is not supported. Choose a PDF, DOCX, or PPTX file.`)
      return
    }
    setUploadError('')
    setUploading(true)
    setUploadingName(file.name)
    try {
      const created = await documentService.upload(file)
      setDocuments((current) => [created, ...current])
    } catch (reason) {
      setUploadError(reason instanceof Error ? reason.message : 'The document could not be uploaded.')
    } finally {
      setUploading(false)
      setUploadingName('')
    }
  }

  const handleDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault()
    setDragging(false)
    void uploadFile(event.dataTransfer.files[0])
  }

  const handleDelete = async (document: DocumentRecord) => {
    if (!window.confirm(`Delete "${document.name}"?`)) return
    try {
      await documentService.remove(document.id)
      setDocuments((current) => current.filter((item) => item.id !== document.id))
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'The document could not be deleted.')
    }
  }

  const handleReprocess = async (document: DocumentRecord) => {
    try {
      const updated = await documentService.reprocess(document.id)
      setDocuments((current) => current.map((item) => item.id === document.id ? updated : item))
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'The document could not be reprocessed.')
    }
  }

  const filteredDocuments = documents
    .filter((document) => document.name.toLowerCase().includes(search.toLowerCase()))
    .filter((document) => fileType === 'all' || document.fileType === fileType)
    .sort((a, b) => sortOrder === 'newest'
      ? new Date(b.uploadedAt).getTime() - new Date(a.uploadedAt).getTime()
      : new Date(a.uploadedAt).getTime() - new Date(b.uploadedAt).getTime())

  const updateSearch = (value: string) => {
    if (value) setSearchParams({ search: value }, { replace: true })
    else setSearchParams({}, { replace: true })
  }

  return (
    <div className="page-stack">
      <PageHeading
        eyebrow="SOURCE LIBRARY"
        title="Documents"
        description="Manage the source material behind your evidence-backed answers."
        actions={<button className="button button-primary" onClick={() => fileInput.current?.click()}><Upload size={16} />Upload document</button>}
      />

      <input
        ref={fileInput}
        type="file"
        className="visually-hidden"
        accept=".pdf,.docx,.pptx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document,application/vnd.openxmlformats-officedocument.presentationml.presentation"
        onChange={(event) => { void uploadFile(event.target.files?.[0]); event.currentTarget.value = '' }}
        aria-label="Choose a PDF, DOCX, or PPTX file"
      />

      <div
        className={`upload-dropzone${dragging ? ' dragging' : ''}`}
        onDragOver={(event) => { event.preventDefault(); setDragging(true) }}
        onDragLeave={() => setDragging(false)}
        onDrop={handleDrop}
      >
        <div className="upload-symbol"><Upload size={21} /></div>
        <div><strong>Drop documents to add to your library</strong><p>PDF, DOCX, or PPTX · Browse your files to select a document</p></div>
        <button className="button button-secondary button-small" onClick={() => fileInput.current?.click()}>Browse files</button>
      </div>
      {uploadError && <div className="inline-error" role="alert">{uploadError}</div>}

      <section className="panel document-panel">
        <div className="document-toolbar">
          <div className="search-field"><Search size={16} /><input value={search} onChange={(event) => updateSearch(event.target.value)} placeholder="Search documents..." aria-label="Filter documents" /></div>
          <div className="toolbar-filters">
            <label className="sr-only" htmlFor="file-type">File type</label>
            <select id="file-type" className="select-control" value={fileType} onChange={(event) => setFileType(event.target.value)}>
              <option value="all">All file types</option><option value="PDF">PDF</option><option value="DOCX">DOCX</option><option value="PPTX">PPTX</option>
            </select>
            <label className="sr-only" htmlFor="sort-documents">Sort order</label>
            <select id="sort-documents" className="select-control" value={sortOrder} onChange={(event) => setSortOrder(event.target.value)}>
              <option value="newest">Newest first</option><option value="oldest">Oldest first</option>
            </select>
            <button className="icon-button" onClick={() => void loadDocuments()} aria-label="Refresh documents" title="Refresh"><RefreshCw size={16} /></button>
          </div>
        </div>

        <div className="table-scroll">
          <table className="data-table">
            <thead><tr><th>DOCUMENT</th><th>TYPE</th><th>UPLOADED</th><th>STATUS</th><th>PAGES</th><th>CHUNKS</th><th aria-label="Actions" /></tr></thead>
            <tbody>
              {filteredDocuments.map((document) => (
                <tr key={document.id}>
                  <td><button className="document-name document-name-button" onClick={() => setSelectedDocument(document)}><span className="file-icon"><FileText size={16} /></span>{document.name}</button></td>
                  <td><span className="file-type-badge">{document.fileType}</span></td>
                  <td>{new Date(document.uploadedAt).toLocaleDateString()}</td>
                  <td><span className={`status-label ${document.status}`}>{document.status}</span></td>
                  <td>{document.pages ?? '—'}</td><td>{document.chunks ?? '—'}</td>
                  <td><div className="row-actions"><button className="icon-button" aria-label={`Reprocess ${document.name}`} onClick={() => void handleReprocess(document)}><RefreshCw size={15} /></button><button className="icon-button danger-hover" aria-label={`Delete ${document.name}`} onClick={() => void handleDelete(document)}><Trash2 size={15} /></button><button className="icon-button" aria-label={`View details for ${document.name}`} onClick={() => setSelectedDocument(document)}><MoreHorizontal size={16} /></button></div></td>
                </tr>
              ))}
            </tbody>
          </table>
          {loading && <div className="table-empty compact"><span className="spinner" /><strong>Loading documents…</strong></div>}
          {!loading && filteredDocuments.length === 0 && (
            <div className="table-empty"><div className="empty-icon"><FileText size={20} /></div><strong>{search || fileType !== 'all' ? 'No matching documents' : 'Your library is empty'}</strong><span>{search || fileType !== 'all' ? 'Try another search or file type.' : 'Upload a document to start building your knowledge base.'}</span></div>
          )}
        </div>
        {error && <div className="panel-inline-notice"><IntegrationNotice>{error}</IntegrationNotice><button className="button button-secondary button-small" onClick={() => void loadDocuments()}>Retry</button></div>}
      </section>
      {uploading && <div className="upload-progress" role="status"><span className="spinner" /><span><strong>Sending {uploadingName}</strong><small>Waiting for the document API response…</small></span></div>}
      {selectedDocument && (
        <div className="modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setSelectedDocument(null) }}>
          <section className="panel document-modal" role="dialog" aria-modal="true" aria-labelledby="document-detail-title">
            <div className="panel-heading"><div><span className="eyebrow">DOCUMENT DETAILS</span><h2 id="document-detail-title">{selectedDocument.name}</h2></div><button className="icon-button" onClick={() => setSelectedDocument(null)} aria-label="Close document details">×</button></div>
            <div className="document-metadata">
              <span><small>FILE TYPE</small><strong>{selectedDocument.fileType}</strong></span>
              <span><small>PROCESSING STATUS</small><strong className={`status-label ${selectedDocument.status}`}>{selectedDocument.status}</strong></span>
              <span><small>UPLOADED</small><strong>{new Date(selectedDocument.uploadedAt).toLocaleString()}</strong></span>
              <span><small>PAGES / CHUNKS</small><strong>{selectedDocument.pages ?? '—'} / {selectedDocument.chunks ?? '—'}</strong></span>
            </div>
            <div className="document-preview">
              <strong>Extracted text & chunk preview</strong>
              <p>Text previews, chunk contents, and page references will be displayed when document-detail and chunk endpoints are implemented.</p>
            </div>
            <div className="document-preview history-preview">
              <strong>Processing history</strong>
              <p><span className="status-dot" />{selectedDocument.status} · {new Date(selectedDocument.uploadedAt).toLocaleString()}</p>
            </div>
          </section>
        </div>
      )}
    </div>
  )
}
