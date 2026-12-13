import React, { useMemo, useState } from 'react';
import { useApp } from '../../context/AppContext';
import { DocumentItem } from '../../types';
import {
  Camera,
  Download,
  Eye,
  FileCheck2,
  FileText,
  Image as ImageIcon,
  Paperclip,
  Plus,
  Search,
  Send,
  Upload,
  X,
} from 'lucide-react';

const PHOTO_PRESETS = [
  { label: 'Islamabad Tower Site', url: '/images/hero-site.jpg' },
  { label: 'Bahria IT & Innovation Hub', url: '/images/project-it-hub.jpg' },
  { label: 'Lahore Villas Site', url: '/images/project-lahore-villas.jpg' },
  { label: 'Ring Road Flyover', url: '/images/project-infra-flyover.jpg' },
  { label: 'Multan Canal Bridge', url: '/images/project-multan-bridge.jpg' },
  { label: 'Site Engineers Inspection', url: '/images/team-site-engineers.jpg' },
];

export const ProgressReportsPage: React.FC = () => {
  const { projects, progressReports, user, addProgressReport, uploadFile, showToast } = useApp();
  const [formError, setFormError] = useState<string | null>(null);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [uploadingAttachment, setUploadingAttachment] = useState(false);

  const initialProgressForm = {
    projectId: projects[0]?.id || 'prj-1',
    completionPct: '68',
    description: '',
    imageUrl: PHOTO_PRESETS[0].url,
    attachment: '',
    attachmentName: '',
  };
  const [form, setForm] = useState(initialProgressForm);

  const handlePhotoUpload = async (file?: File) => {
    if (!file) return;
    setUploadingPhoto(true);
    const uploaded = await uploadFile(file);
    setUploadingPhoto(false);
    if (uploaded?.url) {
      setForm((prev) => ({ ...prev, imageUrl: uploaded.url }));
      showToast('success', 'Site Photograph Uploaded', file.name);
    }
  };

  const handleAttachmentUpload = async (file?: File) => {
    if (!file) return;
    setUploadingAttachment(true);
    const uploaded = await uploadFile(file);
    setUploadingAttachment(false);
    if (uploaded?.url) {
      setForm((prev) => ({
        ...prev,
        attachment: uploaded.url,
        attachmentName: uploaded.fileName,
      }));
      showToast('success', 'Report Attachment Uploaded', file.name);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    const pct = Number(form.completionPct);
    const desc = form.description.trim();

    if (!Number.isFinite(pct) || pct < 0 || pct > 100) {
      setFormError('Completion percentage must be between 0 and 100.');
      return;
    }
    if (desc.length < 5) {
      setFormError('Progress description must be at least 5 characters.');
      return;
    }

    const proj = projects.find((p) => p.id === form.projectId) || projects[0];
    addProgressReport({
      projectId: proj.id,
      projectName: proj.name,
      submittedBy: user?.name || 'Site Contractor',
      role: user?.role || 'CONTRACTOR',
      completionPct: pct,
      description: desc,
      imageUrl: form.imageUrl,
      attachment: form.attachment.trim() || undefined,
    });
    setForm((prev) => ({ ...prev, description: '', attachment: '', attachmentName: '' }));
  };

  const getAttachmentLabel = (val?: string) => {
    if (!val) return '';
    if (val.startsWith('/api/uploads/')) {
      const parts = val.split('/').pop()?.split('-') || [];
      return parts.length > 1 ? parts.slice(1).join('-') : val.split('/').pop() || 'Attachment';
    }
    return val;
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#0F2942]">Site Progress Reports</h1>
        <p className="text-xs text-slate-500">
          Daily engineering updates, uploaded site photography &amp; verified PDF inspection attachments
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-sm space-y-4 h-fit">
          <h2 className="font-bold text-[#0F2942] flex items-center gap-2">
            <Camera className="h-4 w-4 text-[#2563EB]" /> Submit Site Update
          </h2>
          {formError && (
            <div className="p-2.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs">
              {formError}
            </div>
          )}
          <form onSubmit={handleSubmit} className="space-y-3.5 text-xs">
            <div>
              <label className="font-semibold text-slate-600 block mb-1">
                Project Site <span className="text-red-500">*</span>
              </label>
              <select
                value={form.projectId}
                onChange={(e) => setForm({ ...form, projectId: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white"
              >
                {projects.map((p) => (
                  <option key={p.id} value={p.id}>{p.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="font-semibold text-slate-600 block mb-1">
                Updated Completion (%) <span className="text-red-500">*</span>
              </label>
              <input
                type="number"
                min="0"
                max="100"
                required
                value={form.completionPct}
                onChange={(e) => setForm({ ...form, completionPct: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-200"
              />
            </div>

            {/* Real Site Photograph Upload + Preview */}
            <div>
              <label className="font-semibold text-slate-600 block mb-1">Site Photograph</label>
              <div className="p-2.5 rounded-xl border border-dashed border-slate-300 bg-slate-50/70 space-y-2">
                <div className="flex items-center gap-3">
                  <img
                    src={form.imageUrl}
                    alt="Site preview"
                    className="h-14 w-20 rounded-lg object-cover border border-slate-200 shrink-0"
                  />
                  <div className="flex-1 min-w-0 space-y-1.5">
                    <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0B1526] text-white text-[11px] font-semibold cursor-pointer hover:bg-[#172A4A] transition">
                      <Upload className="h-3.5 w-3.5 text-amber-400" />
                      {uploadingPhoto ? 'Uploading...' : 'Upload Site Photo'}
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => handlePhotoUpload(e.target.files?.[0])}
                      />
                    </label>
                    <p className="text-[10px] text-slate-400 truncate">
                      Or select a site preset below
                    </p>
                  </div>
                </div>
                <select
                  value={PHOTO_PRESETS.some((p) => p.url === form.imageUrl) ? form.imageUrl : ''}
                  onChange={(e) => e.target.value && setForm({ ...form, imageUrl: e.target.value })}
                  className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-[11px]"
                >
                  {!PHOTO_PRESETS.some((p) => p.url === form.imageUrl) && (
                    <option value="">Custom Uploaded Photo Selected</option>
                  )}
                  {PHOTO_PRESETS.map((p) => (
                    <option key={p.url} value={p.url}>{p.label}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* Real Attachment Upload (Optional PDF/Document) */}
            <div>
              <label className="font-semibold text-slate-600 block mb-1">
                Report Attachment (Optional PDF / Lab Log)
              </label>
              <div className="flex items-center gap-2">
                <label className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 bg-[#F8FAFC] hover:bg-slate-100 text-[#0F2942] font-semibold cursor-pointer transition">
                  <Paperclip className="h-3.5 w-3.5 text-[#2563EB]" />
                  <span className="truncate">
                    {uploadingAttachment
                      ? 'Uploading File...'
                      : form.attachmentName || 'Choose PDF / CSV / Image'}
                  </span>
                  <input
                    type="file"
                    accept=".pdf,.csv,.txt,.doc,.docx,.xls,.xlsx,.png,.jpg,.jpeg"
                    className="hidden"
                    onChange={(e) => handleAttachmentUpload(e.target.files?.[0])}
                  />
                </label>
                {form.attachment && (
                  <button
                    type="button"
                    onClick={() => setForm((prev) => ({ ...prev, attachment: '', attachmentName: '' }))}
                    className="p-2 rounded-xl border border-slate-200 text-slate-400 hover:text-rose-600"
                    title="Remove attachment"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            </div>

            <div>
              <label className="font-semibold text-slate-600 block mb-1">
                Progress Description <span className="text-red-500">*</span>
              </label>
              <textarea
                required
                maxLength={600}
                rows={3}
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                placeholder="Describe concrete pours, QA tests, or milestones achieved..."
                className="w-full px-3 py-2 rounded-xl border border-slate-200"
              />
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => {
                  setForm({ ...initialProgressForm, projectId: projects[0]?.id || 'prj-1' });
                  setFormError(null);
                }}
                className="px-3.5 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold"
              >
                Reset
              </button>
              <button
                type="submit"
                disabled={uploadingPhoto || uploadingAttachment}
                className="flex-1 py-2.5 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-semibold flex items-center justify-center gap-2 disabled:opacity-60"
              >
                <Send className="h-3.5 w-3.5" /> Publish Site Report
              </button>
            </div>
          </form>
        </div>

        <div className="lg:col-span-2 space-y-4 bt-stagger">
          {progressReports.map((r) => (
            <div
              key={r.id}
              className="bt-card-hover bg-white rounded-2xl p-5 border border-slate-200/80 shadow-sm flex flex-col sm:flex-row gap-5"
            >
              <img
                src={r.imageUrl}
                alt={r.projectName}
                className="w-full sm:w-48 h-36 object-cover rounded-xl shrink-0 border border-slate-100"
              />
              <div className="flex-1 space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="font-bold text-[#0F2942]">{r.projectName}</h3>
                  <span className="px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-700 text-[10px] font-bold">
                    {r.completionPct}% Complete
                  </span>
                </div>
                <p className="text-xs text-slate-600 leading-relaxed">{r.description}</p>
                <div className="flex flex-wrap items-center justify-between pt-2 border-t border-slate-100 text-[11px] text-slate-500">
                  <span>
                    By <strong>{r.submittedBy}</strong> ({r.submittedAt})
                  </span>
                  {r.attachment && (
                    r.attachment.startsWith('/api/uploads/') ? (
                      <a
                        href={`${r.attachment}?download=1`}
                        className="inline-flex items-center gap-1 text-[#2563EB] hover:underline font-semibold"
                      >
                        <Download className="h-3 w-3" /> {getAttachmentLabel(r.attachment)}
                      </a>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-[#2563EB] font-semibold">
                        <Paperclip className="h-3 w-3" /> {r.attachment}
                      </span>
                    )
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export const DocumentsPage: React.FC = () => {
  const { documents, projects, progressReports, user, uploadFile, addDocument, showToast } = useApp();
  const [tab, setTab] = useState<'LIBRARY' | 'GALLERY'>('LIBRARY');
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('ALL');
  const [preview, setPreview] = useState<DocumentItem | null>(null);
  const [lightboxImage, setLightboxImage] = useState<{ url: string; title: string; subtitle: string } | null>(null);
  const [showUpload, setShowUpload] = useState(false);
  const [uploadingDoc, setUploadingDoc] = useState(false);
  const [docForm, setDocForm] = useState({
    title: '',
    category: 'BOQ & CONTRACTS',
    projectId: projects[0]?.id || 'prj-1',
    previewUrl: '',
    fileType: '',
    fileSize: '',
    uploadedFileName: '',
  });

  const categories = ['ALL', 'BOQ & CONTRACTS', 'CAD & ENGINEERING', 'REGULATORY & PEC', 'SITE PHOTOGRAPHS'];

  const filteredDocs = useMemo(() => {
    const q = search.trim().toLowerCase();
    return documents
      .filter((d) => (categoryFilter === 'ALL' ? true : d.category === categoryFilter))
      .filter(
        (d) =>
          !q ||
          d.title.toLowerCase().includes(q) ||
          d.projectName.toLowerCase().includes(q) ||
          d.uploadedBy.toLowerCase().includes(q),
      );
  }, [documents, categoryFilter, search]);

  const galleryPhotos = useMemo(() => {
    const list: { url: string; title: string; subtitle: string }[] = [];
    const seen = new Set<string>();
    const addUnique = (url: string, title: string, subtitle: string) => {
      if (!url || seen.has(url)) return;
      seen.add(url);
      list.push({ url, title, subtitle });
    };
    projects.forEach((p) => addUnique(p.imageUrl, p.name, `${p.city} • ${p.code}`));
    progressReports.forEach((r) => addUnique(r.imageUrl, r.projectName, `Report by ${r.submittedBy} (${r.completionPct}%)`));
    documents
      .filter((d) => ['PNG', 'JPG', 'JPEG', 'WEBP', 'GIF'].includes((d.fileType || '').toUpperCase()))
      .forEach((d) => addUnique(d.previewUrl, d.title, `${d.projectName} • ${d.uploadedAt}`));
    PHOTO_PRESETS.forEach((p) => addUnique(p.url, p.label, 'BuildTrack Site Archive'));
    return list;
  }, [projects, progressReports, documents]);

  const handleDownload = (doc: DocumentItem) => {
    if (doc.previewUrl && doc.previewUrl.startsWith('/api/uploads/')) {
      const a = document.createElement('a');
      a.href = `${doc.previewUrl}?download=1`;
      a.download = doc.title;
      a.click();
      return;
    }
    const blob = new Blob(
      [
        `BuildTrack Pakistan Document Export\nTitle: ${doc.title}\nProject: ${doc.projectName}\nCategory: ${doc.category}\nFile Type: ${doc.fileType} (${doc.fileSize})\nUploaded By: ${doc.uploadedBy} (${doc.uploadedAt})\n`,
      ],
      { type: 'text/plain;charset=utf-8' },
    );
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${doc.title.replace(/[^a-z0-9]+/gi, '_')}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleUploadDocumentSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const title = docForm.title.trim();
    if (title.length < 3) {
      showToast('error', 'Invalid Title', 'Document title must be at least 3 characters.');
      return;
    }
    if (!docForm.previewUrl) {
      showToast('error', 'File Required', 'Please select a document or image file to upload.');
      return;
    }
    const proj = projects.find((p) => p.id === docForm.projectId) || projects[0];
    const saved = await addDocument({
      title,
      category: docForm.category,
      fileType: docForm.fileType || 'PDF',
      fileSize: docForm.fileSize || '1.0 MB',
      projectId: proj.id,
      projectName: proj.name,
      uploadedBy: user?.name || 'BuildTrack User',
      previewUrl: docForm.previewUrl,
    });
    if (saved) {
      setShowUpload(false);
      setDocForm({
        title: '',
        category: 'BOQ & CONTRACTS',
        projectId: projects[0]?.id || 'prj-1',
        previewUrl: '',
        fileType: '',
        fileSize: '',
        uploadedFileName: '',
      });
    }
  };

  const isImageFile = (type: string, url: string) => {
    const t = (type || '').toUpperCase();
    if (['PNG', 'JPG', 'JPEG', 'WEBP', 'GIF', 'IMAGE'].includes(t) || t.includes('JPG')) return true;
    if (t.includes('PDF') || t.includes('DWG') || t.includes('DOC') || t.includes('XLS') || t.includes('CSV')) {
      return false;
    }
    return /\.(png|jpe?g|webp|gif)$/i.test(url);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#0F2942]">Documents &amp; Site Gallery</h1>
          <p className="text-xs text-slate-500">
            BOQs, CAD drawings, PEC compliance files &amp; live site photo repository ({documents.length} files, {galleryPhotos.length} photos)
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="bg-white p-1 rounded-xl border border-slate-200 flex gap-1">
            <button
              onClick={() => setTab('LIBRARY')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                tab === 'LIBRARY' ? 'bg-[#0F2942] text-white' : 'text-slate-600 hover:bg-slate-50'
              }`}
            >
              Document Library ({filteredDocs.length})
            </button>
            <button
              onClick={() => setTab('GALLERY')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                tab === 'GALLERY' ? 'bg-[#0F2942] text-white' : 'text-slate-600 hover:bg-slate-50'
              }`}
            >
              Photo Gallery ({galleryPhotos.length})
            </button>
          </div>
          <button
            onClick={() => setShowUpload(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-[#0B1526] to-[#1E3A8A] hover:from-[#132542] hover:to-[#2563EB] text-white text-xs font-semibold shadow-sm bt-btn"
          >
            <Plus className="h-4 w-4 text-amber-400" /> Upload Document
          </button>
        </div>
      </div>

      {tab === 'LIBRARY' ? (
        <div className="space-y-4">
          <div className="bg-white p-4 rounded-2xl border border-slate-200 flex flex-wrap gap-3 items-center justify-between">
            <div className="relative flex-1 min-w-[220px]">
              <Search className="h-3.5 w-3.5 text-slate-400 absolute left-3 top-2.5" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search document title, project, uploader..."
                className="w-full pl-8 pr-7 py-2 rounded-xl bg-[#F8FAFC] border border-slate-200 text-xs"
              />
              {search && (
                <button
                  type="button"
                  onClick={() => setSearch('')}
                  className="absolute right-2.5 top-2 text-slate-400 hover:text-slate-600"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
            <div className="flex flex-wrap gap-1.5">
              {categories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategoryFilter(cat)}
                  className={`px-3 py-1.5 rounded-lg text-[11px] font-semibold transition ${
                    categoryFilter === cat
                      ? 'bg-[#2563EB] text-white'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {cat === 'ALL' ? 'All Files' : cat}
                </button>
              ))}
            </div>
          </div>

          {filteredDocs.length === 0 ? (
            <div className="bg-white rounded-2xl p-10 border border-slate-200 text-center space-y-2">
              <p className="text-sm font-semibold text-slate-500">No documents match your filter.</p>
              <button
                type="button"
                onClick={() => { setSearch(''); setCategoryFilter('ALL'); }}
                className="px-4 py-1.5 rounded-lg bg-[#0F2942] text-white text-xs font-semibold"
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 bt-stagger">
              {filteredDocs.map((d) => (
                <div
                  key={d.id}
                  className="bt-card-hover bg-white rounded-2xl p-5 border border-slate-200/80 shadow-sm flex items-start justify-between gap-4"
                >
                  <div className="flex items-start gap-3.5 min-w-0">
                    <div className="h-11 w-11 rounded-xl bg-[#0B1526] text-amber-400 flex items-center justify-center shrink-0">
                      {isImageFile(d.fileType, d.previewUrl) ? (
                        <ImageIcon className="h-5 w-5" />
                      ) : (
                        <FileText className="h-5 w-5" />
                      )}
                    </div>
                    <div className="min-w-0">
                      <span className="text-[10px] font-bold uppercase text-[#2563EB]">{d.category}</span>
                      <h3 className="font-bold text-sm text-[#0F2942] truncate">{d.title}</h3>
                      <p className="text-xs text-slate-500 mt-0.5 truncate">{d.projectName}</p>
                      <p className="text-[11px] text-slate-400 mt-1">
                        {d.fileType} • {d.fileSize} • {d.uploadedBy} ({d.uploadedAt})
                      </p>
                    </div>
                  </div>
                  <div className="flex gap-1.5 shrink-0">
                    <button
                      onClick={() => setPreview(d)}
                      className="p-2 rounded-lg bg-[#F8FAFC] hover:bg-[#0F2942] hover:text-white transition"
                      title="Preview"
                    >
                      <Eye className="h-4 w-4" />
                    </button>
                    <button
                      onClick={() => handleDownload(d)}
                      className="p-2 rounded-lg bg-[#F8FAFC] hover:bg-[#2563EB] hover:text-white transition"
                      title="Download"
                    >
                      <Download className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5 bt-stagger">
          {galleryPhotos.map((img, i) => (
            <div
              key={`${img.url}-${i}`}
              onClick={() => setLightboxImage(img)}
              className="bt-card-hover group cursor-pointer bg-white rounded-2xl overflow-hidden border border-slate-200/80 shadow-sm"
            >
              <div className="relative h-48 overflow-hidden">
                <img
                  src={img.url}
                  alt={img.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#081221]/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end justify-between p-3">
                  <span className="text-[11px] text-amber-300 font-semibold flex items-center gap-1">
                    <Eye className="h-3.5 w-3.5" /> Inspect Photo
                  </span>
                </div>
              </div>
              <div className="p-3.5">
                <div className="text-xs font-bold text-[#0F2942] truncate">{img.title}</div>
                <div className="text-[11px] text-slate-500 mt-0.5 truncate">{img.subtitle}</div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Upload Document Modal */}
      {showUpload && (
        <div className="fixed inset-0 z-50 bg-slate-950/50 backdrop-blur-[2px] flex items-center justify-center p-4">
          <div className="bt-modal-enter bg-white rounded-3xl max-w-md w-full p-6 space-y-4 shadow-2xl">
            <div className="flex justify-between items-center">
              <h2 className="font-bold text-[#0F2942] flex items-center gap-2">
                <FileCheck2 className="h-5 w-5 text-[#2563EB]" /> Upload Document or Site Photo
              </h2>
              <button onClick={() => setShowUpload(false)}>
                <X className="h-5 w-5 text-slate-400" />
              </button>
            </div>
            <form onSubmit={handleUploadDocumentSubmit} className="space-y-3 text-xs">
              <div>
                <label className="font-semibold text-slate-600 block mb-1">
                  Document Title <span className="text-red-500">*</span>
                </label>
                <input
                  required
                  maxLength={140}
                  value={docForm.title}
                  onChange={(e) => setDocForm({ ...docForm, title: e.target.value })}
                  placeholder="e.g. Margalla Crest Slab Reinforcement Drawing"
                  className="w-full px-3 py-2 rounded-xl border border-slate-200"
                />
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="font-semibold text-slate-600 block mb-1">Category</label>
                  <select
                    value={docForm.category}
                    onChange={(e) => setDocForm({ ...docForm, category: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white"
                  >
                    <option value="BOQ & CONTRACTS">BOQ &amp; Contracts</option>
                    <option value="CAD & ENGINEERING">CAD &amp; Engineering</option>
                    <option value="REGULATORY & PEC">Regulatory &amp; PEC</option>
                    <option value="SITE PHOTOGRAPHS">Site Photographs</option>
                  </select>
                </div>
                <div>
                  <label className="font-semibold text-slate-600 block mb-1">Project</label>
                  <select
                    value={docForm.projectId}
                    onChange={(e) => setDocForm({ ...docForm, projectId: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white"
                  >
                    {projects.map((p) => (
                      <option key={p.id} value={p.id}>{p.name}</option>
                    ))}
                  </select>
                </div>
              </div>
              <div>
                <label className="font-semibold text-slate-600 block mb-1">
                  Select File (PDF, Image, CAD, Excel) <span className="text-red-500">*</span>
                </label>
                <label className="flex flex-col items-center justify-center p-4 rounded-xl border-2 border-dashed border-slate-300 bg-slate-50/70 hover:bg-blue-50/40 hover:border-blue-400 cursor-pointer transition text-center space-y-1">
                  <Upload className="h-5 w-5 text-[#2563EB]" />
                  <span className="font-semibold text-[#0F2942]">
                    {uploadingDoc
                      ? 'Uploading file to server...'
                      : docForm.uploadedFileName || 'Click to choose file from PC (max 10 MB)'}
                  </span>
                  {docForm.fileSize && (
                    <span className="text-[10px] text-emerald-600 font-semibold">
                      Ready • {docForm.fileType} ({docForm.fileSize})
                    </span>
                  )}
                  <input
                    type="file"
                    accept=".pdf,.csv,.txt,.doc,.docx,.xls,.xlsx,.dwg,.png,.jpg,.jpeg,.webp"
                    className="hidden"
                    onChange={async (e) => {
                      const f = e.target.files?.[0];
                      if (!f) return;
                      setUploadingDoc(true);
                      const uploaded = await uploadFile(f);
                      setUploadingDoc(false);
                      if (uploaded?.url) {
                        setDocForm((prev) => ({
                          ...prev,
                          title: prev.title || f.name.replace(/\.[^.]+$/, ''),
                          previewUrl: uploaded.url,
                          fileType: uploaded.fileType,
                          fileSize: uploaded.fileSize,
                          uploadedFileName: uploaded.fileName,
                        }));
                      }
                    }}
                  />
                </label>
              </div>
              <div className="flex gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setShowUpload(false)}
                  className="px-4 py-2.5 rounded-xl border border-slate-200 text-slate-600 font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={uploadingDoc}
                  className="flex-1 py-2.5 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-semibold disabled:opacity-60"
                >
                  Save to Document Library
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Document Preview Modal */}
      {preview && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <div className="bt-modal-enter bg-white rounded-3xl max-w-xl w-full p-6 space-y-4 shadow-2xl">
            <div className="flex justify-between items-center">
              <h2 className="font-bold text-[#0F2942] text-sm">{preview.title}</h2>
              <button onClick={() => setPreview(null)}>
                <X className="h-5 w-5 text-slate-400" />
              </button>
            </div>
            {isImageFile(preview.fileType, preview.previewUrl) ? (
              <img
                src={preview.previewUrl}
                alt={preview.title}
                className="w-full h-72 object-cover rounded-2xl border border-slate-200"
              />
            ) : preview.fileType === 'PDF' && preview.previewUrl.startsWith('/api/uploads/') ? (
              <iframe
                title={preview.title}
                src={preview.previewUrl}
                className="w-full h-80 rounded-2xl border border-slate-200"
              />
            ) : (
              <img
                src={preview.previewUrl}
                alt={preview.title}
                className="w-full h-60 object-cover rounded-2xl border border-slate-200"
              />
            )}
            <div className="text-xs text-slate-600 flex justify-between">
              <span>{preview.projectName}</span>
              <span>
                {preview.fileType} • {preview.fileSize}
              </span>
            </div>
            <button
              onClick={() => handleDownload(preview)}
              className="w-full py-2.5 rounded-xl bg-[#0F2942] hover:bg-[#1B3B5C] text-white text-xs font-semibold flex items-center justify-center gap-2 transition"
            >
              <Download className="h-4 w-4" /> Download File
            </button>
          </div>
        </div>
      )}

      {/* Photo Gallery Lightbox */}
      {lightboxImage && (
        <div
          onClick={() => setLightboxImage(null)}
          className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bt-modal-enter bg-white rounded-3xl max-w-2xl w-full overflow-hidden shadow-2xl"
          >
            <img
              src={lightboxImage.url}
              alt={lightboxImage.title}
              className="w-full max-h-[70vh] object-cover"
            />
            <div className="p-4 flex items-center justify-between gap-4">
              <div>
                <h3 className="font-bold text-sm text-[#0F2942]">{lightboxImage.title}</h3>
                <p className="text-xs text-slate-500">{lightboxImage.subtitle}</p>
              </div>
              <div className="flex items-center gap-2">
                <a
                  href={lightboxImage.url}
                  download={lightboxImage.title}
                  className="px-3 py-1.5 rounded-lg bg-[#2563EB] text-white text-xs font-semibold inline-flex items-center gap-1"
                >
                  <Download className="h-3.5 w-3.5" /> Save
                </a>
                <button
                  onClick={() => setLightboxImage(null)}
                  className="p-1.5 rounded-lg bg-slate-100 text-slate-600 hover:bg-slate-200"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
