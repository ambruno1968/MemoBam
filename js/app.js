import { MemoBamStorage } from './storage.js';
import { renderFilePreview, getTypedBlob, getExtension } from './preview.js';

const LIGHT_PASTEL = [
  { bg: '#EEF2FF', border: '#C7D2FE' },
  { bg: '#ECFDF5', border: '#A7F3D0' },
  { bg: '#F5F3FF', border: '#DDD6FE' },
  { bg: '#FFF1F2', border: '#FECDD3' },
  { bg: '#F0F9FF', border: '#BAE6FD' }
];

const DARK_PASTEL = [
  { bg: '#1E1B4B', border: '#3730A3' },
  { bg: '#064E3B', border: '#047857' },
  { bg: '#2E1065', border: '#6D28D9' },
  { bg: '#4C0519', border: '#BE123C' },
  { bg: '#0C4A6E', border: '#0369A1' }
];

const storage = new MemoBamStorage();

function getTodayDateStr() {
  const now = new Date();
  const pad = (n) => String(n).padStart(2, '0');
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}

const state = {
  archive: [],
  diary: [],
  notes: [],
  quickNotes: [],
  categories: [],
  activeSection: 'diary',
  globalSearch: '',
  globalDateFilter: '',
  archiveCategoryFilter: '',
  diaryCategoryFilter: '',
  notesCategoryFilter: '',
  excludeDiaryAttachments: localStorage.getItem('memobam_exclude_diary_att') !== 'false',
  diaryDateFilter: getTodayDateStr(),
  pendingExpanded: false,
  draftAttachments: [], // File[]
  noteDraftAttachments: [], // File[]
  editingArchiveId: null,
  editingQuickNoteId: null,
  editingCategoryId: null,
  detailDiaryId: null,
  detailNoteId: null,
  pendingAttachEntryId: null,
  pendingAttachNoteId: null,
  lastArchiveCount: 0,
  lastDiaryCount: 0,
  lastNotesCount: 0,
  deferredInstallPrompt: null,
  dockMode: localStorage.getItem('memobam_dock_mode') || 'normal',
  autoHide: localStorage.getItem('memobam_auto_hide') === 'true',
  isCollapsedEdge: false
};

const els = {
  appShell: document.getElementById('appShell'),
  collapsedEdgeStrip: document.getElementById('collapsedEdgeStrip'),
  collapsedEdgeLabel: document.getElementById('collapsedEdgeLabel'),
  topbarMenuBtn: document.getElementById('topbarMenuBtn'),
  topbarMenuDropdown: document.getElementById('topbarMenuDropdown'),
  autoHideToggleBtn: document.getElementById('autoHideToggleBtn'),
  storageBadge: document.getElementById('storageBadge'),
  totalCountBadge: document.getElementById('totalCountBadge'),
  connectFolderBtn: document.getElementById('connectFolderBtn'),
  connectFolderLabel: document.getElementById('connectFolderLabel'),
  installBtn: document.getElementById('installBtn'),
  manageCategoriesBtn: document.getElementById('manageCategoriesBtn'),
  themeToggleBtn: document.getElementById('themeToggleBtn'),
  settingsOpenBtn: document.getElementById('settingsOpenBtn'),
  creditsBtn: document.getElementById('creditsBtn'),

  creditsModal: document.getElementById('creditsModal'),
  closeCreditsModalBtn: document.getElementById('closeCreditsModalBtn'),
  closeCreditsFooterBtn: document.getElementById('closeCreditsFooterBtn'),
  copyPwaUrlBtn: document.getElementById('copyPwaUrlBtn'),

  globalSearchInput: document.getElementById('globalSearchInput'),
  globalDateInput: document.getElementById('globalDateInput'),
  clearGlobalSearchBtn: document.getElementById('clearGlobalSearchBtn'),
  globalSearchCounts: document.getElementById('globalSearchCounts'),
  globalArchiveCountBtn: document.getElementById('globalArchiveCountBtn'),
  globalDiaryCountBtn: document.getElementById('globalDiaryCountBtn'),
  globalNotesCountBtn: document.getElementById('globalNotesCountBtn'),

  pendingBanner: document.getElementById('pendingBanner'),
  pendingSummaryText: document.getElementById('pendingSummaryText'),
  pendingToggleBtn: document.getElementById('pendingToggleBtn'),
  pendingToggleLabel: document.getElementById('pendingToggleLabel'),
  pendingList: document.getElementById('pendingList'),
  navPendingBadge: document.getElementById('navPendingBadge'),

  dropPane: document.getElementById('dropPane'),
  dropPaneHeading: document.getElementById('dropPaneHeading'),
  customTitleInput: document.getElementById('customTitleInput'),
  customNotesInput: document.getElementById('customNotesInput'),
  customCategorySelect: document.getElementById('customCategorySelect'),
  dropZone: document.getElementById('dropZone'),
  dropZoneTitle: document.getElementById('dropZoneTitle'),
  browseFilesBtn: document.getElementById('browseFilesBtn'),
  fileInput: document.getElementById('fileInput'),
  fixedPathText: document.getElementById('fixedPathText'),
  changePathBtn: document.getElementById('changePathBtn'),
  statusBanner: document.getElementById('statusBanner'),

  archiveTabBtn: document.getElementById('archiveTabBtn'),
  diaryTabBtn: document.getElementById('diaryTabBtn'),
  notesTabBtn: document.getElementById('notesTabBtn'),
  diaryTodayCount: document.getElementById('diaryTodayCount'),
  notesCountBadge: document.getElementById('notesCountBadge'),
  archiveTabContent: document.getElementById('archiveTabContent'),
  diaryTabContent: document.getElementById('diaryTabContent'),
  notesTabContent: document.getElementById('notesTabContent'),
  settingsPane: document.getElementById('settingsPane'),

  excludeDiaryAttachmentsChk: document.getElementById('excludeDiaryAttachmentsChk'),
  mobileToggleDropBtn: document.getElementById('mobileToggleDropBtn'),
  archiveCategoryFilter: document.getElementById('archiveCategoryFilter'),
  archiveSummaryText: document.getElementById('archiveSummaryText'),
  archiveList: document.getElementById('archiveList'),

  diaryDateInput: document.getElementById('diaryDateInput'),
  diaryTodayBtn: document.getElementById('diaryTodayBtn'),
  diaryAllDaysBtn: document.getElementById('diaryAllDaysBtn'),
  diaryCategoryFilter: document.getElementById('diaryCategoryFilter'),
  diaryCategorySelect: document.getElementById('diaryCategorySelect'),
  quickNotesToggleBtn: document.getElementById('quickNotesToggleBtn'),
  quickNotesDropdown: document.getElementById('quickNotesDropdown'),
  quickNotesChips: document.getElementById('quickNotesChips'),
  manageQuickNotesBtn: document.getElementById('manageQuickNotesBtn'),
  fmtBoldBtn: document.getElementById('fmtBoldBtn'),
  fmtItalicBtn: document.getElementById('fmtItalicBtn'),
  fmtBulletBtn: document.getElementById('fmtBulletBtn'),
  fmtCheckBtn: document.getElementById('fmtCheckBtn'),
  draftAttachBtn: document.getElementById('draftAttachBtn'),
  draftAttachInput: document.getElementById('draftAttachInput'),
  diaryEditor: document.getElementById('diaryEditor'),
  saveDiaryBtn: document.getElementById('saveDiaryBtn'),
  draftAttachmentsPanel: document.getElementById('draftAttachmentsPanel'),
  draftAttachmentsList: document.getElementById('draftAttachmentsList'),
  diarySummaryText: document.getElementById('diarySummaryText'),
  diaryList: document.getElementById('diaryList'),

  noteTitleInput: document.getElementById('noteTitleInput'),
  notesCategoryFilter: document.getElementById('notesCategoryFilter'),
  noteCategorySelect: document.getElementById('noteCategorySelect'),
  noteFmtBoldBtn: document.getElementById('noteFmtBoldBtn'),
  noteFmtItalicBtn: document.getElementById('noteFmtItalicBtn'),
  noteFmtBulletBtn: document.getElementById('noteFmtBulletBtn'),
  noteFmtCheckBtn: document.getElementById('noteFmtCheckBtn'),
  noteDraftAttachBtn: document.getElementById('noteDraftAttachBtn'),
  noteDraftAttachInput: document.getElementById('noteDraftAttachInput'),
  noteEditor: document.getElementById('noteEditor'),
  saveNoteBtn: document.getElementById('saveNoteBtn'),
  noteDraftAttachmentsPanel: document.getElementById('noteDraftAttachmentsPanel'),
  noteDraftAttachmentsList: document.getElementById('noteDraftAttachmentsList'),
  notesSummaryText: document.getElementById('notesSummaryText'),
  notesList: document.getElementById('notesList'),

  editItemModal: document.getElementById('editItemModal'),
  closeEditItemModalBtn: document.getElementById('closeEditItemModalBtn'),
  editItemTitleInput: document.getElementById('editItemTitleInput'),
  editItemNotesInput: document.getElementById('editItemNotesInput'),
  editItemCategorySelect: document.getElementById('editItemCategorySelect'),
  editItemShareBtn: document.getElementById('editItemShareBtn'),
  moveArchiveToDiaryBtn: document.getElementById('moveArchiveToDiaryBtn'),
  moveArchiveToNoteBtn: document.getElementById('moveArchiveToNoteBtn'),
  cancelEditItemBtn: document.getElementById('cancelEditItemBtn'),
  saveEditItemBtn: document.getElementById('saveEditItemBtn'),

  diaryDetailModal: document.getElementById('diaryDetailModal'),
  closeDiaryDetailModalBtn: document.getElementById('closeDiaryDetailModalBtn'),
  detailTimestampText: document.getElementById('detailTimestampText'),
  detailDoneChk: document.getElementById('detailDoneChk'),
  detailCategorySelect: document.getElementById('detailCategorySelect'),
  detailBoldBtn: document.getElementById('detailBoldBtn'),
  detailItalicBtn: document.getElementById('detailItalicBtn'),
  detailBulletBtn: document.getElementById('detailBulletBtn'),
  detailCheckBtn: document.getElementById('detailCheckBtn'),
  detailAttachBtn: document.getElementById('detailAttachBtn'),
  detailAttachInput: document.getElementById('detailAttachInput'),
  detailEditor: document.getElementById('detailEditor'),
  detailAttachmentsSection: document.getElementById('detailAttachmentsSection'),
  detailAttachmentsList: document.getElementById('detailAttachmentsList'),
  detailShareBtn: document.getElementById('detailShareBtn'),
  moveDiaryToArchiveBtn: document.getElementById('moveDiaryToArchiveBtn'),
  moveDiaryToNoteBtn: document.getElementById('moveDiaryToNoteBtn'),
  cancelDiaryDetailBtn: document.getElementById('cancelDiaryDetailBtn'),
  saveDiaryDetailBtn: document.getElementById('saveDiaryDetailBtn'),

  settingsModal: document.getElementById('settingsModal'),
  closeSettingsModalBtn: document.getElementById('closeSettingsModalBtn'),
  settingsContentModal: document.getElementById('settingsContentModal'),
  settingsContentMobile: document.getElementById('settingsContentMobile'),

  quickNotesModal: document.getElementById('quickNotesModal'),
  closeQuickNotesModalBtn: document.getElementById('closeQuickNotesModalBtn'),
  closeQuickNotesFooterBtn: document.getElementById('closeQuickNotesFooterBtn'),
  quickNoteInput: document.getElementById('quickNoteInput'),
  saveQuickNoteBtn: document.getElementById('saveQuickNoteBtn'),
  cancelQuickNoteEditBtn: document.getElementById('cancelQuickNoteEditBtn'),
  quickNotesTableBody: document.getElementById('quickNotesTableBody'),

  categoriesModal: document.getElementById('categoriesModal'),
  closeCategoriesModalBtn: document.getElementById('closeCategoriesModalBtn'),
  closeCategoriesFooterBtn: document.getElementById('closeCategoriesFooterBtn'),
  categoryNameInput: document.getElementById('categoryNameInput'),
  categoryColorInput: document.getElementById('categoryColorInput'),
  catScopeArchiveChk: document.getElementById('catScopeArchiveChk'),
  catScopeDiaryChk: document.getElementById('catScopeDiaryChk'),
  catScopeNotesChk: document.getElementById('catScopeNotesChk'),
  saveCategoryBtn: document.getElementById('saveCategoryBtn'),
  cancelCategoryEditBtn: document.getElementById('cancelCategoryEditBtn'),
  categoriesTableBody: document.getElementById('categoriesTableBody'),

  globalSearchPopup: document.getElementById('globalSearchPopup'),
  globalSearchPopupSubtitle: document.getElementById('globalSearchPopupSubtitle'),
  closeGlobalPopupTopBtn: document.getElementById('closeGlobalPopupTopBtn'),
  closeGlobalPopupFooterBtn: document.getElementById('closeGlobalPopupFooterBtn'),
  popupArchiveBadge: document.getElementById('popupArchiveBadge'),
  popupDiaryBadge: document.getElementById('popupDiaryBadge'),
  popupNotesBadge: document.getElementById('popupNotesBadge'),
  popupArchiveList: document.getElementById('popupArchiveList'),
  popupDiaryList: document.getElementById('popupDiaryList'),
  popupNotesList: document.getElementById('popupNotesList'),

  noteDetailModal: document.getElementById('noteDetailModal'),
  closeNoteDetailModalBtn: document.getElementById('closeNoteDetailModalBtn'),
  noteDetailTimestampText: document.getElementById('noteDetailTimestampText'),
  noteDetailTitleInput: document.getElementById('noteDetailTitleInput'),
  noteDetailDoneChk: document.getElementById('noteDetailDoneChk'),
  noteDetailCategorySelect: document.getElementById('noteDetailCategorySelect'),
  noteDetailBoldBtn: document.getElementById('noteDetailBoldBtn'),
  noteDetailItalicBtn: document.getElementById('noteDetailItalicBtn'),
  noteDetailBulletBtn: document.getElementById('noteDetailBulletBtn'),
  noteDetailCheckBtn: document.getElementById('noteDetailCheckBtn'),
  noteDetailAttachBtn: document.getElementById('noteDetailAttachBtn'),
  noteDetailAttachInput: document.getElementById('noteDetailAttachInput'),
  noteDetailEditor: document.getElementById('noteDetailEditor'),
  noteDetailAttachmentsSection: document.getElementById('noteDetailAttachmentsSection'),
  noteDetailAttachmentsList: document.getElementById('noteDetailAttachmentsList'),
  noteDetailShareBtn: document.getElementById('noteDetailShareBtn'),
  moveNoteToArchiveBtn: document.getElementById('moveNoteToArchiveBtn'),
  moveNoteToDiaryBtn: document.getElementById('moveNoteToDiaryBtn'),
  cancelNoteDetailBtn: document.getElementById('cancelNoteDetailBtn'),
  saveNoteDetailBtn: document.getElementById('saveNoteDetailBtn'),
  noteEntryAttachInput: document.getElementById('noteEntryAttachInput'),

  filePreviewModal: document.getElementById('filePreviewModal'),
  filePreviewTitle: document.getElementById('filePreviewTitle'),
  filePreviewSubtitle: document.getElementById('filePreviewSubtitle'),
  previewCategorySelect: document.getElementById('previewCategorySelect'),
  previewShareBtn: document.getElementById('previewShareBtn'),
  previewOpenSystemBtn: document.getElementById('previewOpenSystemBtn'),
  previewSaveFileBtn: document.getElementById('previewSaveFileBtn'),
  closeFilePreviewTopBtn: document.getElementById('closeFilePreviewTopBtn'),
  filePreviewBody: document.getElementById('filePreviewBody'),

  diaryShareModal: document.getElementById('diaryShareModal'),
  diaryShareSubtitle: document.getElementById('diaryShareSubtitle'),
  diaryShareThemeBtn: document.getElementById('diaryShareThemeBtn'),
  closeDiaryShareModalBtn: document.getElementById('closeDiaryShareModalBtn'),
  diarySharePreviewImg: document.getElementById('diarySharePreviewImg'),
  diaryShareCopyImgBtn: document.getElementById('diaryShareCopyImgBtn'),
  diaryShareDownloadBtn: document.getElementById('diaryShareDownloadBtn'),
  diaryShareCopyTextBtn: document.getElementById('diaryShareCopyTextBtn'),
  diaryShareSystemBtn: document.getElementById('diaryShareSystemBtn'),
  cancelDiaryShareBtn: document.getElementById('cancelDiaryShareBtn'),

  entryAttachInput: document.getElementById('entryAttachInput'),
  busyOverlay: document.getElementById('busyOverlay'),
  busyOverlayText: document.getElementById('busyOverlayText'),
  toast: document.getElementById('toast')
};

// ===== HELPERS =====

let toastTimer = null;
function showToast(msg) {
  els.toast.textContent = msg;
  els.toast.classList.remove('hidden');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => els.toast.classList.add('hidden'), 2800);
}

let busyCount = 0;
let busyShowTimer = null;
function showBusy(message = 'Operazione in corso...', delayMs = 120) {
  busyCount++;
  els.busyOverlayText.textContent = message;
  document.body.classList.add('is-busy');
  if (busyCount === 1 && !busyShowTimer) {
    busyShowTimer = setTimeout(() => {
      busyShowTimer = null;
      if (busyCount > 0) {
        els.busyOverlay.classList.remove('hidden');
      }
    }, delayMs);
  }
}

function hideBusy() {
  busyCount = Math.max(0, busyCount - 1);
  if (busyCount === 0) {
    if (busyShowTimer) {
      clearTimeout(busyShowTimer);
      busyShowTimer = null;
    }
    document.body.classList.remove('is-busy');
    els.busyOverlay.classList.add('hidden');
  }
}

async function withBusy(message, fn, delayMs = 120) {
  showBusy(message, delayMs);
  try {
    return await fn();
  } finally {
    hideBusy();
  }
}

function showStatus(msg, isError = false) {
  els.statusBanner.textContent = msg;
  els.statusBanner.classList.toggle('error', isError);
  els.statusBanner.classList.remove('hidden');
}

function escapeHtml(str) {
  return String(str || '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

function formatDateIt(iso) {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso.slice(0, 10);
  return d.toLocaleDateString('it-IT', { day: '2-digit', month: '2-digit', year: 'numeric' });
}

function formatDateInputToIt(yyyyMmDd) {
  if (!yyyyMmDd) return '';
  const [y, m, d] = yyyyMmDd.split('-');
  return `${d}/${m}/${y}`;
}

function formatTimeIt(iso) {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso.slice(11, 19);
  return d.toLocaleTimeString('it-IT', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
}

function formatShortTimeIt(iso) {
  return formatTimeIt(iso).slice(0, 5);
}

function formatBytes(bytes) {
  if (!bytes) return '0 B';
  const units = ['B', 'KB', 'MB', 'GB'];
  let val = bytes;
  let i = 0;
  while (val >= 1024 && i < units.length - 1) {
    val /= 1024;
    i++;
  }
  return i === 0 ? `${Math.round(val)} ${units[i]}` : `${val.toFixed(1)} ${units[i]}`;
}

function getFileBadge(fileName, isDir = false) {
  if (isDir) return 'DIR';
  const idx = (fileName || '').lastIndexOf('.');
  if (idx < 0) return 'FILE';
  const ext = fileName.slice(idx + 1).toUpperCase();
  return ext.length > 5 ? ext.slice(0, 5) : (ext || 'FILE');
}

// ===== RICH EDITOR HELPERS =====

function execEditorCmd(editor, cmd) {
  editor.focus();
  document.execCommand(cmd, false, null);
}

function insertSecondaryCheckBox(editor) {
  editor.focus();
  const sel = window.getSelection();
  let blockNode = null;
  let lineText = '';
  if (sel && sel.rangeCount > 0) {
    let node = sel.anchorNode;
    while (node && node !== editor && node.nodeType === Node.TEXT_NODE) {
      node = node.parentNode;
    }
    if (node && node !== editor) {
      blockNode = node;
      lineText = node.textContent || '';
    } else {
      lineText = editor.textContent || '';
    }
  }
  const hasCheckboxInBlock = blockNode
    ? Boolean(blockNode.querySelector?.('input[type="checkbox"]'))
    : Boolean(editor.querySelector('input[type="checkbox"]') && !editor.innerHTML.includes('<br>') && !editor.querySelector('div,p,li'));

  // Prevent repeating secondary checkbox on the same line
  if (hasCheckboxInBlock || /\[\s*[xX ]?\s*\]/.test(lineText)) {
    return;
  }

  const cb = document.createElement('input');
  cb.type = 'checkbox';
  cb.className = 'diary-inline-check';
  const space = document.createTextNode('\u00A0');

  if (sel && sel.rangeCount > 0) {
    const range = sel.getRangeAt(0);
    range.deleteContents();
    range.insertNode(space);
    range.insertNode(cb);
    range.setStartAfter(space);
    range.collapse(true);
    sel.removeAllRanges();
    sel.addRange(range);
  } else {
    editor.appendChild(cb);
    editor.appendChild(space);
  }
}

function serializeEditorHtml(editor) {
  editor.querySelectorAll('input[type="checkbox"]').forEach((cb) => {
    if (cb.checked) cb.setAttribute('checked', '');
    else cb.removeAttribute('checked');
  });
  return editor.innerHTML.trim();
}

function extractEditorPlainText(editor) {
  const clone = editor.cloneNode(true);
  clone.querySelectorAll('input[type="checkbox"]').forEach((cb) => {
    cb.replaceWith(document.createTextNode(cb.checked ? '[x] ' : '[ ] '));
  });
  clone.querySelectorAll('li').forEach((li) => {
    li.prepend(document.createTextNode('• '));
  });
  return (clone.innerText || clone.textContent || '').trim();
}

function convertBracketCheckboxes(html, ownerType, ownerId) {
  const tmp = document.createElement('div');
  tmp.innerHTML = html;

  const walker = document.createTreeWalker(tmp, NodeFilter.SHOW_TEXT);
  const textNodes = [];
  let n;
  while ((n = walker.nextNode())) {
    if (/\[\s*[xX ]?\s*\]/.test(n.nodeValue)) {
      textNodes.push(n);
    }
  }

  for (const tn of textNodes) {
    const frag = document.createDocumentFragment();
    const parts = tn.nodeValue.split(/(\[\s*[xX ]?\s*\])/g);
    for (const part of parts) {
      const m = part.match(/^\[(\s*[xX ]?\s*)\]$/);
      if (m) {
        const cb = document.createElement('input');
        cb.type = 'checkbox';
        cb.className = 'diary-inline-check';
        if (/x/i.test(m[1])) cb.setAttribute('checked', '');
        if (ownerType && ownerId) {
          cb.dataset.ownerType = ownerType;
          cb.dataset.ownerId = ownerId;
        }
        frag.appendChild(cb);
      } else if (part) {
        frag.appendChild(document.createTextNode(part));
      }
    }
    tn.replaceWith(frag);
  }

  tmp.querySelectorAll('input[type="checkbox"]').forEach((cb) => {
    cb.classList.add('diary-inline-check');
    if (ownerType && ownerId) {
      cb.dataset.ownerType = ownerType;
      cb.dataset.ownerId = ownerId;
    }
  });

  return tmp.innerHTML;
}

function renderDiaryBodyHtml(entry, ownerType = 'diary') {
  const rawHtml = entry.RichContentHtml
    ? entry.RichContentHtml
    : escapeHtml(entry.Text || '').replaceAll('\n', '<br>');
  return convertBracketCheckboxes(rawHtml, ownerType, entry.Id);
}

// ===== THEME =====

function applyTheme(theme) {
  document.documentElement.setAttribute('data-theme', theme);
  localStorage.setItem('memobam_theme', theme);
  els.themeToggleBtn.textContent = theme === 'dark' ? '☀️ Chiaro' : '🌙 Scuro';
  renderDiary();
}

function initTheme() {
  const saved = localStorage.getItem('memobam_theme');
  const prefersDark = window.matchMedia?.('(prefers-color-scheme: dark)').matches;
  applyTheme(saved || (prefersDark ? 'dark' : 'light'));
}

// ===== DATA LOADING & STORAGE STATUS =====

async function reloadData() {
  return withBusy('Caricamento dati...', async () => {
    const [archive, diary, notes, quickNotes, categories] = await Promise.all([
      storage.getArchiveItems(),
      storage.getDiaryEntries(),
      storage.getNotes(),
      storage.getQuickNotes(),
      storage.getCategories()
    ]);
    state.archive = archive;
    state.diary = diary;
    state.notes = notes;
    state.quickNotes = quickNotes;
    state.categories = categories;
    updateStorageBadge();
    renderAll();
  });
}

function updateStorageBadge() {
  if (storage.isFolderConnected()) {
    const modeLabel = storage.isReadOnlyFolder() ? 'Sola lettura' : 'Lettura/Scrittura';
    els.storageBadge.textContent = `📁 ${storage.folderName} (${modeLabel})`;
    els.storageBadge.classList.add('folder-active');
    els.connectFolderLabel.textContent = storage.folderName;
    els.fixedPathText.textContent = `Percorso: 📁 ${storage.folderName}`;
    els.fixedPathText.title = `${storage.folderName} (${modeLabel})`;
  } else if (storage.getPendingReconnectFolderName()) {
    const remembered = storage.getPendingReconnectFolderName();
    els.storageBadge.textContent = `📁 ${remembered}`;
    els.storageBadge.classList.remove('folder-active');
    els.connectFolderLabel.textContent = `Riconnetti ${remembered}`;
    els.fixedPathText.textContent = `Percorso memorizzato: 📁 ${remembered}`;
    els.fixedPathText.title = `Ultima cartella collegata: ${remembered}`;
  } else {
    els.storageBadge.textContent = 'Cache Locale (Offline)';
    els.storageBadge.classList.remove('folder-active');
    els.connectFolderLabel.textContent = 'Cartella';
    els.fixedPathText.textContent = 'Percorso: Cache Locale (Offline)';
    els.fixedPathText.title = 'Dati salvati localmente in IndexedDB';
  }
}

// ===== FILTERING & RENDERING =====

function getUnifiedArchive() {
  const items = state.archive.map((item) => ({
    ...item,
    _isDiaryAttachment: false,
    _diarySourceLabel: '',
    _linkedEntry: null,
    _linkedAttachment: null
  }));

  if (!state.excludeDiaryAttachments) {
    for (const entry of state.diary) {
      for (const att of entry.Attachments || []) {
        items.push({
          Id: `att_${att.Id}`,
          Title: att.FileName,
          OriginalFileName: att.FileName,
          StoredRelativePath: att.StoredRelativePath,
          ArchivedAt: att.AddedAt || entry.Timestamp,
          Notes: '',
          CategoryId: entry.CategoryId || null,
          FileSizeBytes: 0,
          IsDirectory: Boolean(att.IsDirectory),
          IsDone: entry.IsDone,
          _isDiaryAttachment: true,
          _diarySourceLabel: `Allegato Diario (${formatDateIt(entry.Timestamp)} ${formatShortTimeIt(entry.Timestamp)}): ${entry.Text}`,
          _linkedEntry: entry,
          _linkedAttachment: att
        });
      }
    }
  }

  return items.sort((a, b) => new Date(b.ArchivedAt) - new Date(a.ArchivedAt));
}

function matchesTerms(textFields, isoDate, query) {
  if (!query) return true;
  const terms = query.split(/\s+/).filter(Boolean);
  const dateIt = formatDateIt(isoDate).toLowerCase();
  const dateIso = (isoDate || '').slice(0, 10).toLowerCase();
  const timeIt = formatTimeIt(isoDate).toLowerCase();
  const haystack = [...textFields, dateIt, dateIso, timeIt].map((v) => String(v || '').toLowerCase());

  return terms.every((term) => {
    const t = term.toLowerCase();
    return haystack.some((field) => field.includes(t));
  });
}

function getCategoryById(id) {
  if (!id) return null;
  return state.categories.find((c) => c.Id === id) || null;
}

function getCategoryName(id) {
  return getCategoryById(id)?.Name || '';
}

function matchesCategoryFilter(itemCategoryId, filterValue) {
  if (!filterValue) return true;
  if (filterValue === '__none__') return !getCategoryById(itemCategoryId);
  return itemCategoryId === filterValue;
}

function renderCategoryBadge(categoryId) {
  const cat = getCategoryById(categoryId);
  if (!cat) return '';
  const safeColor = /^#[0-9a-fA-F]{6}$/.test(cat.Color || '') ? cat.Color : '#3B82F6';
  return `<span class="category-pill" style="--cat-color:${safeColor}">🏷️ ${escapeHtml(cat.Name)}</span>`;
}

function getCategoryScopes(cat) {
  return Array.isArray(cat?.Scopes) && cat.Scopes.length > 0
    ? cat.Scopes
    : ['archive', 'diary', 'notes'];
}

function categoryHasScope(cat, scope) {
  if (!scope) return true;
  return getCategoryScopes(cat).includes(scope);
}

function populateCategorySelects() {
  document.querySelectorAll('.js-category-select').forEach((sel) => {
    const scope = sel.dataset.scope || '';
    const scopedCats = state.categories.filter((c) => categoryHasScope(c, scope));
    const prev = sel.value;
    sel.innerHTML = [
      '<option value="">Nessuna categoria</option>',
      ...scopedCats.map((c) => `<option value="${c.Id}">${escapeHtml(c.Name)}</option>`)
    ].join('');
    if (prev && scopedCats.some((c) => c.Id === prev)) {
      sel.value = prev;
    } else {
      sel.value = '';
    }
  });

  const filterBindings = [
    [els.archiveCategoryFilter, 'archiveCategoryFilter', 'archive'],
    [els.diaryCategoryFilter, 'diaryCategoryFilter', 'diary'],
    [els.notesCategoryFilter, 'notesCategoryFilter', 'notes']
  ];
  for (const [sel, stateKey, scope] of filterBindings) {
    if (!sel) continue;
    const scopedCats = state.categories.filter((c) => categoryHasScope(c, scope));
    sel.innerHTML = [
      '<option value="">🏷️ Tutte le categorie</option>',
      '<option value="__none__">Senza categoria</option>',
      ...scopedCats.map((c) => `<option value="${c.Id}">🏷️ ${escapeHtml(c.Name)}</option>`)
    ].join('');
    const current = state[stateKey];
    if (current === '__none__' || scopedCats.some((c) => c.Id === current)) {
      sel.value = current;
    } else {
      state[stateKey] = '';
      sel.value = '';
    }
  }
}

function renderAll() {
  populateCategorySelects();
  renderPending();
  renderArchive();
  renderDiary();
  renderNotes();
  renderQuickNotesChips();
}

function combineQueries(a, b) {
  return [a, b].map((s) => (s || '').trim()).filter(Boolean).join(' ');
}

function updateGlobalSearchCounts() {
  const active = Boolean(state.globalSearch || state.globalDateFilter);
  els.globalSearchCounts.classList.toggle('hidden', !active);
  els.globalArchiveCountBtn.textContent = `📁 ${state.lastArchiveCount} Archivio`;
  els.globalDiaryCountBtn.textContent = `📓 ${state.lastDiaryCount} Diario`;
  els.globalNotesCountBtn.textContent = `📝 ${state.lastNotesCount} Post-IT`;
}

function renderPending() {
  const pendingArchive = state.archive.filter((i) => !i.IsDone);
  const pendingDiary = state.diary.filter((e) => !e.IsDone);
  const pendingNotes = state.notes.filter((n) => !n.IsDone);
  const total = pendingArchive.length + pendingDiary.length + pendingNotes.length;

  if (els.navPendingBadge) {
    els.navPendingBadge.textContent = total;
    els.navPendingBadge.classList.toggle('hidden', total === 0);
  }
  els.pendingBanner.classList.toggle('hidden', total === 0);

  if (total === 0) {
    state.pendingExpanded = false;
    els.pendingList.classList.add('collapsed');
    els.pendingList.innerHTML = '';
    return;
  }

  els.pendingSummaryText.textContent = total === 1
    ? '⚠️ Hai 1 elemento non spuntato da terminare'
    : `⚠️ Hai ${total} elementi non spuntati da terminare`;

  els.pendingToggleLabel.textContent = state.pendingExpanded ? 'Nascondi elenco ▴' : 'Visualizza elenco ▾';
  els.pendingList.classList.toggle('collapsed', !state.pendingExpanded);

  const rows = [
    ...pendingArchive.map((i) => ({
      type: 'archive',
      id: i.Id,
      badge: '📁 Archivio',
      summary: i.Title || i.OriginalFileName,
      stamp: `${formatDateIt(i.ArchivedAt)} ${formatTimeIt(i.ArchivedAt)}`
    })),
    ...pendingDiary.map((e) => ({
      type: 'diary',
      id: e.Id,
      badge: '📓 Diario',
      summary: e.Text,
      stamp: `${formatDateIt(e.Timestamp)} ${formatTimeIt(e.Timestamp)}`
    })),
    ...pendingNotes.map((n) => ({
      type: 'notes',
      id: n.Id,
      badge: '📝 Post-IT',
      summary: n.Title || n.Text,
      stamp: `${formatDateIt(n.CreatedAt)} ${formatTimeIt(n.CreatedAt)}`
    }))
  ];

  els.pendingList.innerHTML = rows
    .map(
      (r) => `
      <div class="pending-row" data-type="${r.type}" data-id="${r.id}">
        <div class="pending-row-left">
          <span class="pending-source-badge">${r.badge}</span>
          <div class="pending-row-info">
            <div class="pending-row-title">${escapeHtml(r.summary)}</div>
            <div class="pending-row-date">${r.stamp}</div>
          </div>
        </div>
        <div class="pending-row-actions">
          <button class="btn btn-xs btn-primary js-pending-open" data-type="${r.type}" data-id="${r.id}" type="button">Apri</button>
          <button class="btn btn-xs btn-success js-pending-done" data-type="${r.type}" data-id="${r.id}" type="button">✓ Fatto</button>
        </div>
      </div>`
    )
    .join('');
}

function getFilteredArchiveItems() {
  const effectiveQuery = state.globalSearch;
  const effectiveDate = state.globalDateFilter;

  return getUnifiedArchive().filter((i) => {
    if (effectiveDate && (i.ArchivedAt || '').slice(0, 10) !== effectiveDate) return false;
    if (!matchesCategoryFilter(i.CategoryId, state.archiveCategoryFilter)) return false;
    return matchesTerms([i.Title, i.OriginalFileName, i.Notes, i._diarySourceLabel, getCategoryName(i.CategoryId)], i.ArchivedAt, effectiveQuery);
  });
}

function getFilteredDiaryEntries(ignoreDayFilterWhenGlobal = true) {
  const effectiveQuery = state.globalSearch;
  const effectiveDate = state.globalDateFilter || (ignoreDayFilterWhenGlobal && state.globalSearch ? '' : state.diaryDateFilter);

  return state.diary.filter((e) => {
    if (effectiveDate && (e.Timestamp || '').slice(0, 10) !== effectiveDate) return false;
    if (!matchesCategoryFilter(e.CategoryId, state.diaryCategoryFilter)) return false;
    return matchesTerms(
      [e.Text, getCategoryName(e.CategoryId), ...(e.Attachments || []).map((a) => a.FileName)],
      e.Timestamp,
      effectiveQuery
    );
  });
}

function getFilteredNotes() {
  const effectiveQuery = state.globalSearch;
  const effectiveDate = state.globalDateFilter;

  return state.notes.filter((n) => {
    const stamp = n.CreatedAt || n.UpdatedAt || '';
    if (effectiveDate && stamp.slice(0, 10) !== effectiveDate) return false;
    if (!matchesCategoryFilter(n.CategoryId, state.notesCategoryFilter)) return false;
    return matchesTerms(
      [n.Title, n.Text, getCategoryName(n.CategoryId), ...(n.Attachments || []).map((a) => a.FileName)],
      stamp,
      effectiveQuery
    );
  });
}

function renderGlobalSearchPopup(openIfActive = false) {
  const hasFilter = Boolean(state.globalSearch || state.globalDateFilter);
  if (!hasFilter) {
    els.globalSearchPopup.classList.add('hidden');
    return;
  }

  const archiveResults = getFilteredArchiveItems();
  const diaryResults = getFilteredDiaryEntries(true);
  const notesResults = getFilteredNotes();

  const parts = [];
  if (state.globalSearch) parts.push(`"${state.globalSearch}"`);
  if (state.globalDateFilter) parts.push(`data ${formatDateInputToIt(state.globalDateFilter)}`);
  els.globalSearchPopupSubtitle.textContent = `Filtro attivo: ${parts.join(' • ')}`;

  els.popupArchiveBadge.textContent = archiveResults.length;
  els.popupDiaryBadge.textContent = diaryResults.length;
  els.popupNotesBadge.textContent = notesResults.length;

  els.popupArchiveList.innerHTML = archiveResults.length === 0
    ? `<div class="empty-state">Nessun documento trovato</div>`
    : archiveResults
      .map((item) => `
        <button type="button" class="parallel-row js-popup-archive-row ${item.IsDone ? '' : 'pending-highlight'}" data-id="${item.Id}">
          <div class="parallel-row-title">${item._isDiaryAttachment ? '📓 ' : '📄 '}${escapeHtml(item.Title || item.OriginalFileName)} ${renderCategoryBadge(item.CategoryId)}</div>
          <div class="parallel-row-meta">📅 ${formatDateIt(item.ArchivedAt)} 🕒 ${formatTimeIt(item.ArchivedAt)} • ${escapeHtml(item.OriginalFileName)}</div>
          ${item.Notes ? `<div class="parallel-row-sub">${escapeHtml(item.Notes)}</div>` : ''}
        </button>`)
      .join('');

  els.popupDiaryList.innerHTML = diaryResults.length === 0
    ? `<div class="empty-state">Nessuna nota diario trovata</div>`
    : diaryResults
      .map((entry) => `
        <button type="button" class="parallel-row js-popup-diary-row ${entry.IsDone ? '' : 'pending-highlight'}" data-id="${entry.Id}">
          <div class="parallel-row-title">${escapeHtml(entry.Text)} ${renderCategoryBadge(entry.CategoryId)}</div>
          <div class="parallel-row-meta">📅 ${formatDateIt(entry.Timestamp)} 🕒 ${formatTimeIt(entry.Timestamp)}${(entry.Attachments || []).length ? ` • 📎 ${entry.Attachments.length} allegati` : ''}</div>
        </button>`)
      .join('');

  els.popupNotesList.innerHTML = notesResults.length === 0
    ? `<div class="empty-state">Nessun Post-IT trovato</div>`
    : notesResults
      .map((note) => `
        <button type="button" class="parallel-row js-popup-notes-row ${note.IsDone ? '' : 'pending-highlight'}" data-id="${note.Id}">
          <div class="parallel-row-title">${escapeHtml(note.Title || note.Text)} ${renderCategoryBadge(note.CategoryId)}</div>
          <div class="parallel-row-meta">📅 ${formatDateIt(note.CreatedAt)} 🕒 ${formatTimeIt(note.CreatedAt)}${(note.Attachments || []).length ? ` • 📎 ${note.Attachments.length} allegati` : ''}</div>
          ${note.Title && note.Text ? `<div class="parallel-row-sub">${escapeHtml(note.Text)}</div>` : ''}
        </button>`)
      .join('');

  if (openIfActive) {
    els.globalSearchPopup.classList.remove('hidden');
  }
}

function renderArchive() {
  const all = getFilteredArchiveItems();

  state.lastArchiveCount = all.length;
  updateGlobalSearchCounts();

  const totalCount = state.archive.length;
  els.totalCountBadge.textContent = totalCount === 1 ? '1 scheda' : `${totalCount} schede`;
  els.archiveSummaryText.textContent = all.length === 1 ? '1 scheda trovata' : `${all.length} schede trovate`;

  if (all.length === 0) {
    els.archiveList.innerHTML = `<div class="empty-state">Nessuna scheda trovata.<br>Trascina un documento nella zona di archiviazione per creare la prima scheda.</div>`;
    return;
  }

  els.archiveList.innerHTML = all
    .map((item) => {
      const badge = getFileBadge(item.OriginalFileName, item.IsDirectory);
      const pendingClass = item.IsDone ? '' : 'pending-highlight';
      const sizeText = item._isDiaryAttachment
        ? 'Allegato diario'
        : (item.IsDirectory ? 'Cartella' : formatBytes(item.FileSizeBytes));

      return `
      <article class="item-card ${pendingClass}" data-id="${item.Id}">
        <input type="checkbox" class="done-checkbox js-archive-done" data-id="${item.Id}"
          ${item.IsDone ? 'checked' : ''} title="Fatto (togli la spunta per ricordarti di terminarlo)">
        <div class="file-badge-box">${escapeHtml(badge)}</div>
        <div class="card-main">
          <div class="card-title-row">
            ${item._isDiaryAttachment ? `<span class="diary-source-pill">📓 Diario</span>` : ''}
            ${renderCategoryBadge(item.CategoryId)}
            <span class="card-title">${escapeHtml(item.Title || item.OriginalFileName)}</span>
          </div>
          ${item._isDiaryAttachment ? `<div class="diary-source-label">${escapeHtml(item._diarySourceLabel)}</div>` : ''}
          <div class="card-meta">
            <span class="date-pill">📅 ${formatDateIt(item.ArchivedAt)} &nbsp;🕒 ${formatTimeIt(item.ArchivedAt)}</span>
            <span>${escapeHtml(item.OriginalFileName)}</span>
            <span>• ${sizeText}</span>
          </div>
          ${item.Notes ? `<div class="card-notes">${escapeHtml(item.Notes)}</div>` : ''}
        </div>
        <div class="card-actions">
          <button class="btn btn-xs btn-primary js-archive-open" data-id="${item.Id}" type="button">Apri</button>
          <button class="btn btn-xs btn-neutral js-archive-edit" data-id="${item.Id}" type="button">Modifica</button>
          <button class="btn btn-xs btn-neutral js-archive-share" data-id="${item.Id}" type="button" title="Condividi">📤</button>
          <button class="btn btn-xs btn-danger-soft js-archive-delete" data-id="${item.Id}" type="button">Elimina</button>
        </div>
      </article>`;
    })
    .join('');
}

function renderDiary() {
  const todayKey = getTodayDateStr();
  const todayCount = state.diary.filter((e) => (e.Timestamp || '').slice(0, 10) === todayKey).length;
  els.diaryTodayCount.textContent = todayCount;

  const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
  const palette = isDark ? DARK_PASTEL : LIGHT_PASTEL;

  const effectiveDate = state.globalDateFilter || (state.globalSearch ? '' : state.diaryDateFilter);
  const filtered = getFilteredDiaryEntries(true);

  state.lastDiaryCount = filtered.length;
  updateGlobalSearchCounts();

  const dayLabel = effectiveDate
    ? `del ${formatDateInputToIt(effectiveDate)}`
    : 'in tutti i giorni';
  els.diarySummaryText.textContent = filtered.length === 1
    ? `1 attività registrata ${dayLabel}`
    : `${filtered.length} attività registrate ${dayLabel}`;

  if (filtered.length === 0) {
    els.diaryList.innerHTML = `<div class="empty-state">Nessuna attività registrata per questo filtro.<br>Scrivi qui sopra e clicca 💾 Salva per iniziare.</div>`;
    return;
  }

  els.diaryList.innerHTML = filtered
    .map((entry, idx) => {
      const color = palette[idx % palette.length];
      const pendingClass = entry.IsDone ? '' : 'pending-highlight';
      const attachmentsHtml = (entry.Attachments || [])
        .map((att) => {
          const icon = att.IsDirectory ? '📁' : '📎';
          return `
          <span class="attach-chip">
            <button class="attach-open-btn js-diary-att-open" data-entry-id="${entry.Id}" data-att-id="${att.Id}" type="button" title="Apri allegato">
              ${icon} ${escapeHtml(att.FileName)}
            </button>
            <button class="attach-remove-btn js-diary-att-remove" data-entry-id="${entry.Id}" data-att-id="${att.Id}" type="button" title="Rimuovi allegato">✕</button>
          </span>`;
        })
        .join('');

      return `
      <article class="item-card js-diary-row ${pendingClass}" style="background:${color.bg};border-color:${entry.IsDone ? color.border : '#F59E0B'}" data-id="${entry.Id}">
        <input type="checkbox" class="done-checkbox js-diary-done" data-id="${entry.Id}"
          ${entry.IsDone ? 'checked' : ''} title="Fatto (togli la spunta per ricordarti di terminarlo)">
        <span class="diary-date-pill">📅 ${formatDateIt(entry.Timestamp)} &nbsp;🕒 ${formatTimeIt(entry.Timestamp)}</span>
        <div class="card-main">
          ${entry.CategoryId && getCategoryById(entry.CategoryId) ? `<div class="card-title-row">${renderCategoryBadge(entry.CategoryId)}</div>` : ''}
          <div class="diary-text">${renderDiaryBodyHtml(entry)}</div>
          ${attachmentsHtml ? `<div class="attach-chips">${attachmentsHtml}</div>` : ''}
        </div>
        <div class="card-actions">
          <button class="btn btn-xs btn-primary js-diary-open" data-id="${entry.Id}" type="button" title="Apri nota completa">Apri</button>
          <button class="btn btn-xs btn-neutral js-diary-attach" data-id="${entry.Id}" type="button" title="Allega file a questa riga">📎 Allega</button>
          <button class="btn btn-xs btn-neutral js-diary-share" data-id="${entry.Id}" type="button" title="Condividi">📤</button>
          <button class="btn btn-xs btn-danger-soft js-diary-delete" data-id="${entry.Id}" type="button">Elimina</button>
        </div>
      </article>`;
    })
    .join('');
}

function renderNotes() {
  const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
  const palette = isDark ? DARK_PASTEL : LIGHT_PASTEL;

  const filtered = getFilteredNotes();
  state.lastNotesCount = filtered.length;
  updateGlobalSearchCounts();

  els.notesCountBadge.textContent = state.notes.length;
  els.notesSummaryText.textContent = filtered.length === 1
    ? '1 Post-IT salvato'
    : `${filtered.length} Post-IT salvati`;

  if (filtered.length === 0) {
    els.notesList.innerHTML = `<div class="empty-state">Nessun Post-IT trovato.<br>Scrivi qui sopra e clicca 💾 Salva per creare il primo Post-IT.</div>`;
    return;
  }

  els.notesList.innerHTML = filtered
    .map((note, idx) => {
      const color = palette[idx % palette.length];
      const pendingClass = note.IsDone ? '' : 'pending-highlight';
      const attachmentsHtml = (note.Attachments || [])
        .map((att) => `
          <span class="attach-chip">
            <button class="attach-open-btn js-note-att-open" data-note-id="${note.Id}" data-att-id="${att.Id}" type="button" title="Apri allegato">
              📎 ${escapeHtml(att.FileName)}
            </button>
            <button class="attach-remove-btn js-note-att-remove" data-note-id="${note.Id}" data-att-id="${att.Id}" type="button" title="Rimuovi allegato">✕</button>
          </span>`)
        .join('');

      return `
      <article class="item-card js-note-row ${pendingClass}" style="background:${color.bg};border-color:${note.IsDone ? color.border : '#F59E0B'}" data-id="${note.Id}">
        <input type="checkbox" class="done-checkbox js-note-done" data-id="${note.Id}"
          ${note.IsDone ? 'checked' : ''} title="Fatto (togli la spunta per ricordarti di terminarlo)">
        <span class="diary-date-pill">📅 ${formatDateIt(note.CreatedAt)} &nbsp;🕒 ${formatTimeIt(note.CreatedAt)}</span>
        <div class="card-main">
          <div class="card-title-row">
            ${renderCategoryBadge(note.CategoryId)}
            ${note.Title ? `<div class="card-title">${escapeHtml(note.Title)}</div>` : ''}
          </div>
          <div class="diary-text">${renderDiaryBodyHtml(note, 'notes')}</div>
          ${attachmentsHtml ? `<div class="attach-chips">${attachmentsHtml}</div>` : ''}
        </div>
        <div class="card-actions">
          <button class="btn btn-xs btn-primary js-note-open" data-id="${note.Id}" type="button" title="Apri Post-IT completo">Apri</button>
          <button class="btn btn-xs btn-neutral js-note-attach" data-id="${note.Id}" type="button" title="Allega file a questo Post-IT">📎 Allega</button>
          <button class="btn btn-xs btn-neutral js-note-share" data-id="${note.Id}" type="button" title="Condividi">📤</button>
          <button class="btn btn-xs btn-danger-soft js-note-delete" data-id="${note.Id}" type="button">Elimina</button>
        </div>
      </article>`;
    })
    .join('');
}

function renderNoteDraftAttachments() {
  if (state.noteDraftAttachments.length === 0) {
    els.noteDraftAttachmentsPanel.classList.add('hidden');
    els.noteDraftAttachmentsList.innerHTML = '';
    return;
  }
  els.noteDraftAttachmentsPanel.classList.remove('hidden');
  els.noteDraftAttachmentsList.innerHTML = state.noteDraftAttachments
    .map((file, idx) => `
      <span class="attach-chip">
        <span>📎 ${escapeHtml(file.name)}</span>
        <button class="attach-remove-btn js-remove-note-draft-att" data-idx="${idx}" type="button" title="Rimuovi allegato dalla bozza">✕</button>
      </span>`)
    .join('');
}

function renderDraftAttachments() {
  if (state.draftAttachments.length === 0) {
    els.draftAttachmentsPanel.classList.add('hidden');
    els.draftAttachmentsList.innerHTML = '';
    return;
  }
  els.draftAttachmentsPanel.classList.remove('hidden');
  els.draftAttachmentsList.innerHTML = state.draftAttachments
    .map((file, idx) => `
      <span class="attach-chip">
        <span>📎 ${escapeHtml(file.name)}</span>
        <button class="attach-remove-btn js-remove-draft-att" data-idx="${idx}" type="button" title="Rimuovi allegato dalla bozza">✕</button>
      </span>`)
    .join('');
}

function renderQuickNotesChips() {
  if (!state.quickNotes || state.quickNotes.length === 0) {
    els.quickNotesChips.innerHTML = `<span style="font-size:0.78rem;color:var(--text-muted);padding:6px 8px">Nessuna nota pronta</span>`;
    return;
  }
  els.quickNotesChips.innerHTML = state.quickNotes
    .map((n) => `
      <button type="button" class="menu-item-btn js-quick-note-chip" data-id="${n.Id}" role="menuitem"
        title="Clicca per inserire questa nota pronta nell'editor">⚡ ${escapeHtml(n.Text)}</button>`)
    .join('');
}

function renderQuickNotesTable() {
  if (!state.quickNotes || state.quickNotes.length === 0) {
    els.quickNotesTableBody.innerHTML = `<tr><td colspan="2" style="text-align:center;color:var(--text-muted);padding:18px">Nessuna nota pronta salvata.</td></tr>`;
    return;
  }
  els.quickNotesTableBody.innerHTML = state.quickNotes
    .map((n) => `
      <tr>
        <td>${escapeHtml(n.Text)}</td>
        <td class="col-actions">
          <div class="table-actions-cell">
            <button type="button" class="btn btn-xs btn-primary js-qn-use" data-id="${n.Id}" title="Inserisci nel Diario">↙️ Usa</button>
            <button type="button" class="btn btn-xs btn-neutral js-qn-edit" data-id="${n.Id}">✏️ Modifica</button>
            <button type="button" class="btn btn-xs btn-danger-soft js-qn-delete" data-id="${n.Id}">🗑️ Elimina</button>
          </div>
        </td>
      </tr>`)
    .join('');
}

function insertTextIntoDiaryEditor(text) {
  if (!text) return;
  const current = extractEditorPlainText(els.diaryEditor);
  if (!current) {
    els.diaryEditor.textContent = text;
  } else {
    els.diaryEditor.innerHTML += `<br>${escapeHtml(text)}`;
  }
  els.diaryEditor.focus();
}

function resetQuickNoteEditMode() {
  state.editingQuickNoteId = null;
  els.quickNoteInput.value = '';
  els.saveQuickNoteBtn.textContent = '➕ Aggiungi';
  els.cancelQuickNoteEditBtn.classList.add('hidden');
}

function renderCategoriesTable() {
  if (!state.categories || state.categories.length === 0) {
    els.categoriesTableBody.innerHTML = `<tr><td colspan="3" style="text-align:center;color:var(--text-muted);padding:18px">Nessuna categoria creata. Aggiungine una qui sopra.</td></tr>`;
    return;
  }
  const scopeLabels = {
    archive: '📁 Archivio',
    diary: '📓 Diario',
    notes: '📝 Post-IT'
  };
  els.categoriesTableBody.innerHTML = state.categories
    .map((cat) => {
      const safeColor = /^#[0-9a-fA-F]{6}$/.test(cat.Color || '') ? cat.Color : '#3B82F6';
      const scopesHtml = getCategoryScopes(cat)
        .map((s) => `<span class="category-scope-chip">${scopeLabels[s] || s}</span>`)
        .join('');
      return `
      <tr>
        <td><span class="category-pill" style="--cat-color:${safeColor}">🏷️ ${escapeHtml(cat.Name)}</span></td>
        <td><div class="category-scope-chips">${scopesHtml}</div></td>
        <td class="col-actions">
          <div class="table-actions-cell">
            <button class="btn btn-xs btn-neutral js-cat-edit" data-id="${cat.Id}" type="button">✏️ Modifica</button>
            <button class="btn btn-xs btn-danger-soft js-cat-delete" data-id="${cat.Id}" type="button">🗑️</button>
          </div>
        </td>
      </tr>`;
    })
    .join('');
}

function resetCategoryEditMode() {
  state.editingCategoryId = null;
  els.categoryNameInput.value = '';
  els.categoryColorInput.value = '#3B82F6';
  els.catScopeArchiveChk.checked = true;
  els.catScopeDiaryChk.checked = true;
  els.catScopeNotesChk.checked = true;
  els.saveCategoryBtn.textContent = '➕ Aggiungi';
  els.cancelCategoryEditBtn.classList.add('hidden');
}

function openCategoriesModal() {
  resetCategoryEditMode();
  renderCategoriesTable();
  els.categoriesModal.classList.remove('hidden');
  els.categoryNameInput.focus();
}

// ===== ACTIONS =====

async function handleDroppedOrSelectedFiles(fileList) {
  const files = Array.from(fileList || []);
  if (files.length === 0) return;

  if (state.activeSection === 'diary' || state.activeSection === 'notes') {
    const targetList = state.activeSection === 'notes' ? state.noteDraftAttachments : state.draftAttachments;
    for (const file of files) {
      if (!targetList.some((f) => f.name === file.name && f.size === file.size)) {
        targetList.push(file);
      }
    }
    if (state.activeSection === 'notes') {
      renderNoteDraftAttachments();
    } else {
      renderDraftAttachments();
    }
    showStatus(
      files.length === 1
        ? `Allegato pronto: "${files[0].name}" (clicca 💾 Salva)`
        : `${files.length} allegati pronti (clicca 💾 Salva)`
    );
    return;
  }

  try {
    const added = await withBusy('Salvataggio file in corso...', () =>
      storage.addArchiveFiles(
        files,
        els.customTitleInput.value,
        els.customNotesInput.value,
        els.customCategorySelect.value || null
      )
    );
    if (added.length === 0) return;

    els.customTitleInput.value = '';
    els.customNotesInput.value = '';
    els.customCategorySelect.value = '';
    await reloadData();

    if (added.length === 1) {
      const item = added[0];
      showStatus(`Archiviato: "${item.Title}" (${formatDateIt(item.ArchivedAt)} ${formatTimeIt(item.ArchivedAt)})`);
    } else {
      showStatus(`Archiviati ${added.length} elementi`);
    }
  } catch (err) {
    showStatus(err?.message || 'Errore durante l\'archiviazione', true);
  }
}

let currentPreview = {
  blob: null,
  fileName: '',
  objectUrl: null,
  ownerType: null,
  ownerId: null
};

function closeFilePreview() {
  els.filePreviewModal.classList.add('hidden');
  els.filePreviewBody.innerHTML = '';
  if (currentPreview.objectUrl) {
    URL.revokeObjectURL(currentPreview.objectUrl);
  }
  currentPreview = { blob: null, fileName: '', objectUrl: null, ownerType: null, ownerId: null };
  els.previewCategorySelect.classList.add('hidden');
}

function triggerFileDownload(blob, fileName) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = fileName || 'documento';
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}

async function openStoredFile(storedRelativePath, fileName, isDiaryAttachment = false) {
  const blob = await withBusy('Lettura file in corso...', () =>
    storage.getStoredFileBlob(storedRelativePath, isDiaryAttachment),
    2000
  );
  if (!blob) {
    showToast(`File non disponibile localmente (${storedRelativePath || fileName})`);
    return;
  }

  if (blob.size > 1024 * 1024) {
    const proceed = confirm(
      `L'allegato "${fileName || 'documento'}" pesa ${formatBytes(blob.size)} (superiore a 1 MB).\nL'apertura dell'anteprima potrebbe richiedere qualche secondo.\n\nVuoi continuare?`
    );
    if (!proceed) return;
  }

  if (currentPreview.objectUrl) {
    URL.revokeObjectURL(currentPreview.objectUrl);
  }

  let ownerType = null;
  let ownerId = null;
  let ownerCategoryId = '';
  if (isDiaryAttachment === 'notes') {
    const note = state.notes.find((n) => (n.Attachments || []).some((a) => a.StoredRelativePath === storedRelativePath));
    if (note) {
      ownerType = 'notes';
      ownerId = note.Id;
      ownerCategoryId = note.CategoryId || '';
    }
  } else if (isDiaryAttachment) {
    const entry = state.diary.find((d) => (d.Attachments || []).some((a) => a.StoredRelativePath === storedRelativePath));
    if (entry) {
      ownerType = 'diary';
      ownerId = entry.Id;
      ownerCategoryId = entry.CategoryId || '';
    }
  } else {
    const item = state.archive.find((i) => i.StoredRelativePath === storedRelativePath);
    if (item) {
      ownerType = 'archive';
      ownerId = item.Id;
      ownerCategoryId = item.CategoryId || '';
    }
  }
  currentPreview.ownerType = ownerType;
  currentPreview.ownerId = ownerId;
  if (ownerType && ownerId) {
    const scopedCats = state.categories.filter((c) => categoryHasScope(c, ownerType));
    els.previewCategorySelect.innerHTML = [
      '<option value="">🏷️ Nessuna categoria</option>',
      ...scopedCats.map((c) => `<option value="${c.Id}">🏷️ ${escapeHtml(c.Name)}</option>`)
    ].join('');
    els.previewCategorySelect.value = scopedCats.some((c) => c.Id === ownerCategoryId) ? ownerCategoryId : '';
    els.previewCategorySelect.classList.remove('hidden');
  } else {
    els.previewCategorySelect.classList.add('hidden');
  }

  const ext = getExtension(fileName);
  els.filePreviewTitle.textContent = `📄 ${fileName || 'Anteprima Documento'}`;
  els.filePreviewSubtitle.textContent = `${ext ? ext.toUpperCase() + ' • ' : ''}${formatBytes(blob.size)}`;
  els.filePreviewBody.innerHTML = `<div class="empty-state">Caricamento anteprima...</div>`;
  els.filePreviewModal.classList.remove('hidden');

  const { objectUrl } = await withBusy(
    'Apertura anteprima in corso...',
    () => renderFilePreview(blob, fileName, els.filePreviewBody),
    2000
  );
  currentPreview = { blob, fileName, objectUrl, ownerType, ownerId };
}

function downloadJsonFile(filename, data) {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}

function openEditArchiveModal(item) {
  state.editingArchiveId = item.Id;
  els.editItemTitleInput.value = item.Title || '';
  els.editItemNotesInput.value = item.Notes || '';
  els.editItemCategorySelect.value = item.CategoryId || '';
  els.editItemModal.classList.remove('hidden');
  els.editItemTitleInput.focus();
}

async function openPendingItem(type, id) {
  if (type === 'archive') {
    const item = getUnifiedArchive().find((i) => i.Id === id);
    switchSection('archive');
    const card = els.archiveList.querySelector(`.item-card[data-id="${id}"]`);
    card?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    if (item) {
      await openStoredFile(item.StoredRelativePath, item.OriginalFileName, item._isDiaryAttachment);
    }
    return;
  }

  if (type === 'notes') {
    const note = state.notes.find((n) => n.Id === id);
    if (note) {
      switchSection('notes');
      renderNotes();
      const card = els.notesList.querySelector(`.item-card[data-id="${id}"]`);
      card?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      openNoteDetailModal(note);
    }
    return;
  }

  const entry = state.diary.find((d) => d.Id === id);
  if (entry) {
    state.diaryDateFilter = (entry.Timestamp || '').slice(0, 10);
    els.diaryDateInput.value = state.diaryDateFilter;
    switchSection('diary');
    renderDiary();
    const card = els.diaryList.querySelector(`.item-card[data-id="${id}"]`);
    card?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    openDiaryDetailModal(entry);
  }
}

function openDiaryDetailModal(entry) {
  state.detailDiaryId = entry.Id;
  els.detailTimestampText.textContent = `📅 ${formatDateIt(entry.Timestamp)}   🕒 ${formatTimeIt(entry.Timestamp)}`;
  els.detailDoneChk.checked = Boolean(entry.IsDone);
  els.detailCategorySelect.value = entry.CategoryId || '';
  els.detailEditor.innerHTML = renderDiaryBodyHtml(entry, 'diary');
  renderDetailAttachments(entry);
  els.diaryDetailModal.classList.remove('hidden');
  els.detailEditor.focus();
}

function openNoteDetailModal(note) {
  state.detailNoteId = note.Id;
  els.noteDetailTimestampText.textContent = `📅 ${formatDateIt(note.CreatedAt)}   🕒 ${formatTimeIt(note.CreatedAt)}`;
  els.noteDetailTitleInput.value = note.Title || '';
  els.noteDetailDoneChk.checked = Boolean(note.IsDone);
  els.noteDetailCategorySelect.value = note.CategoryId || '';
  els.noteDetailEditor.innerHTML = renderDiaryBodyHtml(note, 'notes');
  renderNoteDetailAttachments(note);
  els.noteDetailModal.classList.remove('hidden');
  els.noteDetailEditor.focus();
}

function buildSafeFileName(title, ext = '.txt') {
  const clean = String(title || 'MemoBam')
    .replace(/[\\/:*?"<>|]/g, '_')
    .replace(/\s+/g, '_')
    .slice(0, 60)
    .replace(/^_+|_+$/g, '');
  return `${clean || 'MemoBam'}${ext}`;
}

async function collectAttachmentsAsFiles(attachments = [], scope = 'diary') {
  const files = [];
  for (const att of attachments || []) {
    if (!att?.StoredRelativePath) continue;
    const blob = await storage.getStoredFileBlob(att.StoredRelativePath, scope);
    if (blob) {
      files.push(new File([blob], att.FileName || 'allegato', { type: blob.type || 'application/octet-stream' }));
    }
  }
  return files;
}

const diaryShareState = {
  entry: null,
  cardTheme: 'light',
  pngBlob: null,
  pngFile: null,
  previewUrl: null,
  fileName: 'MemoBam-Diario.png',
  shareTitle: 'Nota Diario MemoBam',
  shareText: '',
  attachmentFiles: []
};

function parseHexRgb(hex, fallback = [59, 130, 246]) {
  const m = String(hex || '').trim().match(/^#([0-9a-fA-F]{2})([0-9a-fA-F]{2})([0-9a-fA-F]{2})$/);
  if (!m) return fallback;
  return [parseInt(m[1], 16), parseInt(m[2], 16), parseInt(m[3], 16)];
}

function rgbaFromHex(hex, alpha) {
  const [r, g, b] = parseHexRgb(hex);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

function formatDiaryShareStamp(iso) {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return `${formatDateIt(iso)} • ${formatShortTimeIt(iso)}`;
  const weekday = d.toLocaleDateString('it-IT', { weekday: 'short' });
  const capWeekday = weekday ? weekday.charAt(0).toUpperCase() + weekday.slice(1) : '';
  const datePart = d.toLocaleDateString('it-IT', { day: '2-digit', month: 'long', year: 'numeric' });
  const timePart = d.toLocaleTimeString('it-IT', { hour: '2-digit', minute: '2-digit' });
  return `${capWeekday} ${datePart}  •  ${timePart}`.trim();
}

function buildDiaryShareFileName(iso) {
  const d = iso ? new Date(iso) : new Date();
  const valid = Number.isNaN(d.getTime()) ? new Date() : d;
  const pad = (n) => String(n).padStart(2, '0');
  return `MemoBam_Diario_${valid.getFullYear()}-${pad(valid.getMonth() + 1)}-${pad(valid.getDate())}_${pad(valid.getHours())}${pad(valid.getMinutes())}.png`;
}

function buildDiaryPlainShareText(entry) {
  const catName = getCategoryName(entry.CategoryId);
  const lines = [
    `📓 Diario MemoBam (${formatDateIt(entry.Timestamp)} ${formatShortTimeIt(entry.Timestamp)})`,
    entry.IsDone ? '✅ Stato: Completata' : '⏳ Stato: Da terminare'
  ];
  if (catName) lines.push(`🏷️ Categoria: ${catName}`);
  const tmp = document.createElement('div');
  tmp.innerHTML = renderDiaryBodyHtml(entry, 'diary');
  const extracted = extractEditorPlainText(tmp) || (entry.Text || '').trim();
  if (extracted) lines.push('', extracted);
  const atts = entry.Attachments || [];
  if (atts.length > 0) {
    lines.push('', `📎 Allegati (${atts.length}): ${atts.map((a) => a.FileName).join(', ')}`);
  }
  return lines.join('\n');
}

function parseDiaryEntryRichBlocks(entry) {
  const container = document.createElement('div');
  container.innerHTML = renderDiaryBodyHtml(entry, 'diary');

  const blocks = [];
  let currentRuns = [];
  let currentPrefix = null;
  let lineHasContent = false;

  const flushLine = (forceEmpty = false) => {
    // Trim leading/trailing pure whitespace on the line while preserving internal spacing
    const merged = [];
    for (const r of currentRuns) {
      if (!r.text) continue;
      const last = merged[merged.length - 1];
      if (last && last.bold === r.bold && last.italic === r.italic) {
        last.text += r.text;
      } else {
        merged.push({ ...r });
      }
    }
    if (merged.length > 0) {
      merged[0].text = merged[0].text.replace(/^[ \t\u00A0]+/, '');
      merged[merged.length - 1].text = merged[merged.length - 1].text.replace(/[ \t\u00A0]+$/, '');
    }
    const nonEmpty = merged.filter((r) => r.text.length > 0);

    if (nonEmpty.length > 0 || currentPrefix) {
      blocks.push({ prefix: currentPrefix, runs: nonEmpty, isSpacer: false });
    } else if (forceEmpty && blocks.length > 0 && !blocks[blocks.length - 1].isSpacer) {
      blocks.push({ prefix: null, runs: [], isSpacer: true });
    }
    currentRuns = [];
    currentPrefix = null;
    lineHasContent = false;
  };

  const walk = (node, style) => {
    if (node.nodeType === Node.TEXT_NODE) {
      const raw = (node.nodeValue || '').replace(/\r/g, '');
      const parts = raw.split('\n');
      parts.forEach((part, idx) => {
        if (idx > 0) flushLine(true);
        const normalized = part.replace(/\t/g, '  ');
        if (normalized) {
          currentRuns.push({ text: normalized, bold: style.bold, italic: style.italic });
          if (normalized.trim()) lineHasContent = true;
        }
      });
      return;
    }

    if (node.nodeType !== Node.ELEMENT_NODE) return;
    const tag = node.tagName.toUpperCase();

    if (tag === 'BR') {
      flushLine(true);
      return;
    }

    if (tag === 'INPUT' && node.type === 'checkbox') {
      const checked = node.checked || node.hasAttribute('checked');
      if (!lineHasContent && (!currentPrefix || currentPrefix.type === 'bullet')) {
        currentPrefix = { type: 'check', checked };
      } else {
        currentRuns.push({ text: checked ? ' ☑ ' : ' ☐ ', bold: true, italic: false });
        lineHasContent = true;
      }
      return;
    }

    const nextStyle = {
      bold: style.bold || tag === 'B' || tag === 'STRONG',
      italic: style.italic || tag === 'I' || tag === 'EM'
    };

    const isBlock = ['DIV', 'P', 'LI', 'UL', 'OL', 'SECTION', 'ARTICLE', 'BLOCKQUOTE', 'H1', 'H2', 'H3', 'H4'].includes(tag);

    if (isBlock && (lineHasContent || currentPrefix)) {
      flushLine(false);
    }

    if (tag === 'LI') {
      currentPrefix = { type: 'bullet' };
    }

    for (const child of node.childNodes) {
      walk(child, nextStyle);
    }

    if (['DIV', 'P', 'LI', 'BLOCKQUOTE', 'H1', 'H2', 'H3', 'H4'].includes(tag)) {
      const isEmptyBlock = !lineHasContent && !currentPrefix;
      flushLine(isEmptyBlock);
    }
  };

  walk(container, { bold: false, italic: false });
  if (lineHasContent || currentPrefix) {
    flushLine(false);
  }

  while (blocks.length > 0 && blocks[blocks.length - 1].isSpacer) {
    blocks.pop();
  }

  if (blocks.length === 0) {
    const fallback = (entry.Text || '').trim() || 'Nota diario senza testo';
    return [{ prefix: null, runs: [{ text: fallback, bold: false, italic: false }], isSpacer: false }];
  }

  return blocks;
}

function setShareCanvasFont(ctx, size, bold = false, italic = false) {
  const style = italic ? 'italic ' : '';
  const weight = bold ? '700 ' : '400 ';
  ctx.font = `${style}${weight}${size}px "Segoe UI", system-ui, -apple-system, Roboto, sans-serif`;
}

function wrapStyledRuns(ctx, runs, maxWidth, fontSize) {
  if (!runs || runs.length === 0) {
    return [[]];
  }
  const tokens = [];
  for (const run of runs) {
    const pieces = run.text.match(/\S+|\s+/g) || [];
    for (const p of pieces) {
      tokens.push({ text: p, bold: run.bold, italic: run.italic, isSpace: /^\s+$/.test(p) });
    }
  }

  const lines = [];
  let currentLine = [];
  let currentWidth = 0;

  const pushSegment = (lineArr, text, bold, italic, width) => {
    const last = lineArr[lineArr.length - 1];
    if (last && last.bold === bold && last.italic === italic) {
      last.text += text;
      last.width += width;
    } else {
      lineArr.push({ text, bold, italic, width });
    }
  };

  for (const tok of tokens) {
    if (tok.isSpace && currentLine.length === 0) continue;
    setShareCanvasFont(ctx, fontSize, tok.bold, tok.italic);
    const w = ctx.measureText(tok.text).width;

    if (currentWidth + w <= maxWidth) {
      pushSegment(currentLine, tok.text, tok.bold, tok.italic, w);
      currentWidth += w;
      continue;
    }

    if (tok.isSpace) {
      lines.push(currentLine);
      currentLine = [];
      currentWidth = 0;
      continue;
    }

    if (currentLine.length > 0) {
      lines.push(currentLine);
      currentLine = [];
      currentWidth = 0;
    }

    if (w <= maxWidth) {
      pushSegment(currentLine, tok.text, tok.bold, tok.italic, w);
      currentWidth = w;
    } else {
      // Break ultra-long unbroken word/URL safely across lines
      let chunk = '';
      let chunkW = 0;
      for (const ch of tok.text) {
        const chW = ctx.measureText(ch).width;
        if (chunkW + chW > maxWidth && chunk) {
          pushSegment(currentLine, chunk, tok.bold, tok.italic, chunkW);
          lines.push(currentLine);
          currentLine = [];
          chunk = ch;
          chunkW = chW;
        } else {
          chunk += ch;
          chunkW += chW;
        }
      }
      if (chunk) {
        pushSegment(currentLine, chunk, tok.bold, tok.italic, chunkW);
        currentWidth = chunkW;
      }
    }
  }

  if (currentLine.length > 0 || lines.length === 0) {
    lines.push(currentLine);
  }
  return lines;
}

function drawRoundedRectPath(ctx, x, y, w, h, r) {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.arcTo(x + w, y, x + w, y + h, rad);
  ctx.arcTo(x + w, y + h, x, y + h, rad);
  ctx.arcTo(x, y + h, x, y, rad);
  ctx.arcTo(x, y, x + w, y, rad);
  ctx.closePath();
}

function drawMemoBamVectorLogo(ctx, x, y, size) {
  const s = size / 512;
  ctx.save();
  ctx.translate(x, y);

  const bgGrad = ctx.createLinearGradient(0, 0, size, size);
  bgGrad.addColorStop(0, '#4F46E5');
  bgGrad.addColorStop(1, '#0EA5E9');
  drawRoundedRectPath(ctx, 0, 0, size, size, 112 * s);
  ctx.fillStyle = bgGrad;
  ctx.fill();

  drawRoundedRectPath(ctx, 96 * s, 108 * s, 320 * s, 296 * s, 32 * s);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.96)';
  ctx.fill();

  drawRoundedRectPath(ctx, 132 * s, 156 * s, 176 * s, 24 * s, 12 * s);
  ctx.fillStyle = '#4F46E5';
  ctx.fill();

  drawRoundedRectPath(ctx, 132 * s, 206 * s, 248 * s, 18 * s, 9 * s);
  ctx.fillStyle = '#94A3B8';
  ctx.fill();

  drawRoundedRectPath(ctx, 132 * s, 244 * s, 210 * s, 18 * s, 9 * s);
  ctx.fillStyle = '#CBD5E1';
  ctx.fill();

  drawRoundedRectPath(ctx, 132 * s, 298 * s, 128 * s, 62 * s, 14 * s);
  ctx.fillStyle = '#EEF2FF';
  ctx.fill();
  ctx.lineWidth = Math.max(1.2, 6 * s);
  ctx.strokeStyle = '#4F46E5';
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(168 * s, 329 * s);
  ctx.lineTo(186 * s, 347 * s);
  ctx.lineTo(222 * s, 311 * s);
  ctx.strokeStyle = '#4F46E5';
  ctx.lineWidth = Math.max(1.6, 10 * s);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(348 * s, 329 * s, 34 * s, 0, Math.PI * 2);
  ctx.fillStyle = '#10B981';
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(348 * s, 313 * s);
  ctx.lineTo(348 * s, 345 * s);
  ctx.moveTo(332 * s, 329 * s);
  ctx.lineTo(364 * s, 329 * s);
  ctx.strokeStyle = '#FFFFFF';
  ctx.lineWidth = Math.max(1.5, 9 * s);
  ctx.lineCap = 'round';
  ctx.stroke();

  ctx.restore();
}

function drawVectorCheckbox(ctx, x, y, size, checked, isDark) {
  ctx.save();
  drawRoundedRectPath(ctx, x, y, size, size, 5);
  if (checked) {
    ctx.fillStyle = '#2563EB';
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(x + size * 0.25, y + size * 0.52);
    ctx.lineTo(x + size * 0.44, y + size * 0.72);
    ctx.lineTo(x + size * 0.77, y + size * 0.3);
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 2.2;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.stroke();
  } else {
    ctx.fillStyle = isDark ? 'rgba(30, 41, 59, 0.8)' : '#FFFFFF';
    ctx.fill();
    ctx.lineWidth = 1.8;
    ctx.strokeStyle = isDark ? '#64748B' : '#94A3B8';
    ctx.stroke();
  }
  ctx.restore();
}

async function renderDiaryShareScreenBlob(entry, cardTheme = 'light') {
  const isDark = cardTheme === 'dark';
  const dpr = 2;
  const W = 720;
  const outerPad = 26;
  const cardX = outerPad;
  const cardY = outerPad;
  const cardW = W - outerPad * 2;
  const innerPadX = 28;
  const contentX = cardX + innerPadX;
  const contentW = cardW - innerPadX * 2;

  const measureCanvas = document.createElement('canvas');
  const mctx = measureCanvas.getContext('2d');

  const bodyFontSize = 16.5;
  const lineHeight = 26;
  const prefixIndent = 28;
  const textAreaLeftPad = 16; // space after vertical accent bar

  const cat = getCategoryById(entry.CategoryId);
  const accentHex = cat && /^#[0-9a-fA-F]{6}$/.test(cat.Color || '')
    ? cat.Color
    : '#4F46E5';

  // 1. Measure rich text blocks
  const rawBlocks = parseDiaryEntryRichBlocks(entry);
  const laidOutBlocks = rawBlocks.map((b) => {
    if (b.isSpacer) return { ...b, lines: [], height: 12 };
    const indent = b.prefix ? prefixIndent : 0;
    const availW = contentW - textAreaLeftPad - indent;
    const lines = wrapStyledRuns(mctx, b.runs, availW, bodyFontSize);
    return { ...b, indent, lines, height: Math.max(1, lines.length) * lineHeight + 6 };
  });

  const totalBodyHeight = Math.max(
    44,
    laidOutBlocks.reduce((acc, b) => acc + b.height, 0) - 6
  );

  // 2. Measure attachment chips if any
  const atts = entry.Attachments || [];
  const chipRows = [];
  if (atts.length > 0) {
    setShareCanvasFont(mctx, 12.5, true, false);
    let row = [];
    let rowW = 0;
    for (const att of atts) {
      const label = `${att.IsDirectory ? '📁' : '📎'} ${att.FileName || 'allegato'}`;
      let displayLabel = label;
      if (displayLabel.length > 52) displayLabel = displayLabel.slice(0, 49) + '…';
      const chipW = Math.min(contentW, mctx.measureText(displayLabel).width + 22);
      if (row.length > 0 && rowW + chipW + 8 > contentW) {
        chipRows.push(row);
        row = [{ label: displayLabel, width: chipW }];
        rowW = chipW;
      } else {
        row.push({ label: displayLabel, width: chipW });
        rowW += (row.length > 1 ? 8 : 0) + chipW;
      }
    }
    if (row.length > 0) chipRows.push(row);
  }

  const headerH = 68;
  const accentBarH = 3;
  const metaRowH = 48;
  const bodyTopPad = 6;
  const bodyBottomPad = 22;
  const attSectionH = chipRows.length > 0
    ? 34 + chipRows.length * 30 + 14
    : 0;
  const footerH = 42;

  const cardH = headerH + accentBarH + metaRowH + bodyTopPad + totalBodyHeight + bodyBottomPad + attSectionH + footerH;
  const H = cardH + outerPad * 2;

  const canvas = document.createElement('canvas');
  canvas.width = Math.round(W * dpr);
  canvas.height = Math.round(H * dpr);
  const ctx = canvas.getContext('2d');
  ctx.scale(dpr, dpr);

  // 3. Outer studio gradient backdrop
  const outerGrad = ctx.createLinearGradient(0, 0, W, H);
  if (isDark) {
    outerGrad.addColorStop(0, '#070B14');
    outerGrad.addColorStop(0.5, '#0F172A');
    outerGrad.addColorStop(1, '#1A163A');
  } else {
    outerGrad.addColorStop(0, '#E0E7FF');
    outerGrad.addColorStop(0.5, '#EFF6FF');
    outerGrad.addColorStop(1, '#E0F2FE');
  }
  ctx.fillStyle = outerGrad;
  ctx.fillRect(0, 0, W, H);

  // Subtle ambient glow
  const glow = ctx.createRadialGradient(W * 0.15, H * 0.1, 10, W * 0.15, H * 0.1, 280);
  glow.addColorStop(0, rgbaFromHex(accentHex, isDark ? 0.22 : 0.14));
  glow.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, W, H);

  // 4. Main Card container + shadow
  ctx.save();
  ctx.shadowColor = isDark ? 'rgba(0, 0, 0, 0.55)' : 'rgba(15, 23, 42, 0.14)';
  ctx.shadowBlur = 26;
  ctx.shadowOffsetX = 0;
  ctx.shadowOffsetY = 10;
  drawRoundedRectPath(ctx, cardX, cardY, cardW, cardH, 20);
  ctx.fillStyle = isDark ? '#0B1120' : '#FFFFFF';
  ctx.fill();
  ctx.restore();

  // Clip everything inside card rounded rect
  ctx.save();
  drawRoundedRectPath(ctx, cardX, cardY, cardW, cardH, 20);
  ctx.clip();

  // 5. Card Header Band
  const hdrGrad = ctx.createLinearGradient(cardX, cardY, cardX + cardW, cardY + headerH);
  hdrGrad.addColorStop(0, '#0F172A');
  hdrGrad.addColorStop(0.6, '#1E1B4B');
  hdrGrad.addColorStop(1, '#172554');
  ctx.fillStyle = hdrGrad;
  ctx.fillRect(cardX, cardY, cardW, headerH);

  drawMemoBamVectorLogo(ctx, contentX, cardY + 15, 38);

  setShareCanvasFont(ctx, 18, true, false);
  ctx.fillStyle = '#FFFFFF';
  ctx.textBaseline = 'alphabetic';
  ctx.fillText('MemoBam', contentX + 49, cardY + 33);

  setShareCanvasFont(ctx, 10.5, true, false);
  ctx.fillStyle = '#93C5FD';
  ctx.fillText('DIARIO GIORNALIERO', contentX + 49, cardY + 49);

  // Date & Time glass pill on right of header
  const stampText = `📅 ${formatDiaryShareStamp(entry.Timestamp)}`;
  setShareCanvasFont(ctx, 12.5, true, false);
  const stampW = ctx.measureText(stampText).width + 24;
  const stampH = 30;
  const stampX = cardX + cardW - innerPadX - stampW;
  const stampY = cardY + (headerH - stampH) / 2;
  drawRoundedRectPath(ctx, stampX, stampY, stampW, stampH, 999);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.12)';
  ctx.fill();
  ctx.lineWidth = 1;
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.28)';
  ctx.stroke();
  ctx.fillStyle = '#F1F5F9';
  ctx.textBaseline = 'middle';
  ctx.fillText(stampText, stampX + 12, stampY + stampH / 2 + 0.5);

  // Accent bar right under header
  const barGrad = ctx.createLinearGradient(cardX, 0, cardX + cardW, 0);
  barGrad.addColorStop(0, accentHex);
  barGrad.addColorStop(1, '#0EA5E9');
  ctx.fillStyle = barGrad;
  ctx.fillRect(cardX, cardY + headerH, cardW, accentBarH);

  // 6. Meta pills row (Status + Category)
  let cursorY = cardY + headerH + accentBarH + 14;
  let pillX = contentX;

  const statusLabel = entry.IsDone ? '✓ Completata' : '⏳ Da terminare';
  setShareCanvasFont(ctx, 12, true, false);
  const statusW = ctx.measureText(statusLabel).width + 22;
  const pillH = 25;
  drawRoundedRectPath(ctx, pillX, cursorY, statusW, pillH, 999);
  if (entry.IsDone) {
    ctx.fillStyle = isDark ? 'rgba(16, 185, 129, 0.16)' : '#ECFDF5';
    ctx.fill();
    ctx.lineWidth = 1;
    ctx.strokeStyle = isDark ? 'rgba(52, 211, 153, 0.4)' : '#A7F3D0';
    ctx.stroke();
    ctx.fillStyle = isDark ? '#6EE7B7' : '#047857';
  } else {
    ctx.fillStyle = isDark ? 'rgba(245, 158, 11, 0.18)' : '#FEF3C7';
    ctx.fill();
    ctx.lineWidth = 1;
    ctx.strokeStyle = isDark ? 'rgba(251, 191, 36, 0.45)' : '#FCD34D';
    ctx.stroke();
    ctx.fillStyle = isDark ? '#FDE68A' : '#B45309';
  }
  ctx.textBaseline = 'middle';
  ctx.fillText(statusLabel, pillX + 11, cursorY + pillH / 2 + 0.5);
  pillX += statusW + 10;

  if (cat) {
    const trimmedCatName = cat.Name.length > 42 ? `${cat.Name.slice(0, 40)}…` : cat.Name;
    const catLabel = `🏷️ ${trimmedCatName}`;
    setShareCanvasFont(ctx, 12, true, false);
    const maxCatW = cardX + cardW - innerPadX - pillX;
    const catW = Math.min(maxCatW, ctx.measureText(catLabel).width + 22);
    drawRoundedRectPath(ctx, pillX, cursorY, catW, pillH, 999);
    ctx.fillStyle = rgbaFromHex(accentHex, isDark ? 0.2 : 0.12);
    ctx.fill();
    ctx.lineWidth = 1;
    ctx.strokeStyle = rgbaFromHex(accentHex, isDark ? 0.5 : 0.35);
    ctx.stroke();
    ctx.fillStyle = isDark ? '#E2E8F0' : accentHex;
    ctx.fillText(catLabel, pillX + 11, cursorY + pillH / 2 + 0.5);
  }

  // 7. Rich Body Content with vertical accent quote bar
  const bodyStartY = cardY + headerH + accentBarH + metaRowH + bodyTopPad;
  drawRoundedRectPath(ctx, contentX, bodyStartY + 2, 4, totalBodyHeight - 4, 2);
  ctx.fillStyle = rgbaFromHex(accentHex, isDark ? 0.85 : 0.75);
  ctx.fill();

  let blockY = bodyStartY;
  const textPrimary = isDark ? '#F1F5F9' : '#0F172A';
  const textChecked = isDark ? '#94A3B8' : '#475569';

  for (const blk of laidOutBlocks) {
    if (blk.isSpacer) {
      blockY += blk.height;
      continue;
    }

    const baseX = contentX + textAreaLeftPad;
    if (blk.prefix?.type === 'bullet') {
      ctx.beginPath();
      ctx.arc(baseX + 9, blockY + lineHeight / 2, 3.5, 0, Math.PI * 2);
      ctx.fillStyle = isDark ? '#60A5FA' : accentHex;
      ctx.fill();
    } else if (blk.prefix?.type === 'check') {
      drawVectorCheckbox(ctx, baseX + 2, blockY + (lineHeight - 17) / 2, 17, blk.prefix.checked, isDark);
    }

    const isCheckedLine = blk.prefix?.type === 'check' && blk.prefix.checked;
    let lineY = blockY;
    for (const segs of blk.lines) {
      let runX = baseX + blk.indent;
      for (const seg of segs) {
        setShareCanvasFont(ctx, bodyFontSize, seg.bold, seg.italic);
        ctx.fillStyle = isCheckedLine ? textChecked : textPrimary;
        ctx.textBaseline = 'middle';
        ctx.fillText(seg.text, runX, lineY + lineHeight / 2 + 0.5);
        runX += seg.width;
      }
      lineY += lineHeight;
    }

    blockY += blk.height;
  }

  // 8. Attachments Section (if present)
  let sectionY = bodyStartY + totalBodyHeight + bodyBottomPad;
  if (chipRows.length > 0) {
    ctx.beginPath();
    ctx.moveTo(contentX, sectionY);
    ctx.lineTo(contentX + contentW, sectionY);
    ctx.strokeStyle = isDark ? '#1E293B' : '#E2E8F0';
    ctx.lineWidth = 1;
    ctx.stroke();

    setShareCanvasFont(ctx, 10.5, true, false);
    ctx.fillStyle = isDark ? '#94A3B8' : '#64748B';
    ctx.textBaseline = 'alphabetic';
    ctx.fillText(`ALLEGATI COLLEGATI (${atts.length})`, contentX, sectionY + 21);

    let chipY = sectionY + 30;
    for (const row of chipRows) {
      let chipX = contentX;
      for (const chip of row) {
        drawRoundedRectPath(ctx, chipX, chipY, chip.width, 24, 6);
        ctx.fillStyle = isDark ? '#1E293B' : '#F8FAFC';
        ctx.fill();
        ctx.lineWidth = 1;
        ctx.strokeStyle = isDark ? '#334155' : '#CBD5E1';
        ctx.stroke();

        setShareCanvasFont(ctx, 12.5, true, false);
        ctx.fillStyle = isDark ? '#93C5FD' : '#1D4ED8';
        ctx.textBaseline = 'middle';
        ctx.fillText(chip.label, chipX + 11, chipY + 12.5);
        chipX += chip.width + 8;
      }
      chipY += 30;
    }
    sectionY += attSectionH;
  }

  // 9. Card Footer
  const footerY = cardY + cardH - footerH;
  ctx.fillStyle = isDark ? '#080D1A' : '#F8FAFC';
  ctx.fillRect(cardX, footerY, cardW, footerH);

  ctx.beginPath();
  ctx.moveTo(cardX, footerY);
  ctx.lineTo(cardX + cardW, footerY);
  ctx.strokeStyle = isDark ? '#1E293B' : '#E2E8F0';
  ctx.lineWidth = 1;
  ctx.stroke();

  setShareCanvasFont(ctx, 11.5, true, false);
  ctx.fillStyle = isDark ? '#64748B' : '#64748B';
  ctx.textBaseline = 'middle';
  ctx.fillText('📓 Scheda Diario • MemoBam', contentX, footerY + footerH / 2 + 0.5);

  const brandUrl = 'ambruno1968.github.io/MemoBam';
  setShareCanvasFont(ctx, 11.5, false, false);
  const urlW = ctx.measureText(brandUrl).width;
  ctx.fillStyle = isDark ? '#60A5FA' : '#2563EB';
  ctx.fillText(brandUrl, cardX + cardW - innerPadX - urlW, footerY + footerH / 2 + 0.5);

  ctx.restore(); // end clip

  // Outer card crisp border
  drawRoundedRectPath(ctx, cardX, cardY, cardW, cardH, 20);
  ctx.lineWidth = 1;
  ctx.strokeStyle = isDark ? 'rgba(148, 163, 184, 0.22)' : '#CBD5E1';
  ctx.stroke();

  return new Promise((resolve) => {
    canvas.toBlob((blob) => resolve(blob), 'image/png');
  });
}

async function refreshDiaryShareCardPreview() {
  const entry = diaryShareState.entry;
  if (!entry) return;

  const isDark = diaryShareState.cardTheme === 'dark';
  els.diaryShareThemeBtn.textContent = isDark ? '☀️ Card Chiara' : '🌙 Card Scura';

  const blob = await renderDiaryShareScreenBlob(entry, diaryShareState.cardTheme);
  if (!blob) return;

  if (diaryShareState.previewUrl) {
    URL.revokeObjectURL(diaryShareState.previewUrl);
  }
  const fileName = buildDiaryShareFileName(entry.Timestamp);
  diaryShareState.pngBlob = blob;
  diaryShareState.fileName = fileName;
  diaryShareState.pngFile = new File([blob], fileName, { type: 'image/png' });
  diaryShareState.previewUrl = URL.createObjectURL(blob);
  els.diarySharePreviewImg.src = diaryShareState.previewUrl;
}

function closeDiaryShareModal() {
  els.diaryShareModal.classList.add('hidden');
  if (diaryShareState.previewUrl) {
    URL.revokeObjectURL(diaryShareState.previewUrl);
    diaryShareState.previewUrl = null;
  }
}

async function openDiaryShareModal(entry) {
  if (!entry) return;
  const currentAppTheme = document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
  diaryShareState.entry = entry;
  diaryShareState.cardTheme = currentAppTheme;
  diaryShareState.shareTitle = `Diario MemoBam ${formatDateIt(entry.Timestamp)}`;
  diaryShareState.shareText = buildDiaryPlainShareText(entry);
  diaryShareState.attachmentFiles = [];

  await withBusy('Creazione Screen riga diario...', async () => {
    await refreshDiaryShareCardPreview();
    if ((entry.Attachments || []).length > 0) {
      diaryShareState.attachmentFiles = await collectAttachmentsAsFiles(entry.Attachments, true);
    }
  });

  const canNativeShare = typeof navigator.share === 'function';
  els.diaryShareSystemBtn.classList.toggle('hidden', !canNativeShare);
  els.diaryShareModal.classList.remove('hidden');
}

async function copyDiaryShareScreenToClipboard() {
  const blob = diaryShareState.pngBlob;
  if (!blob) return false;
  if (navigator.clipboard?.write && typeof window.ClipboardItem === 'function') {
    try {
      await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]);
      showToast('📸 Screen copiato negli appunti! Incollalo con Ctrl+V su WhatsApp, Mail o Teams');
      return true;
    } catch {
      // Fallback below
    }
  }
  triggerFileDownload(blob, diaryShareState.fileName);
  showToast('💾 Appunti immagine non supportati qui: Screen scaricato in PNG');
  return false;
}

async function saveDiaryShareScreenPng() {
  const blob = diaryShareState.pngBlob;
  if (!blob) return;
  const fileName = diaryShareState.fileName || 'MemoBam_Diario.png';
  if (typeof window.showSaveFilePicker === 'function') {
    try {
      const handle = await window.showSaveFilePicker({
        suggestedName: fileName,
        types: [{
          description: 'Immagine PNG',
          accept: { 'image/png': ['.png'] }
        }]
      });
      const writable = await handle.createWritable();
      await writable.write(blob);
      await writable.close();
      showToast(`💾 Screen salvato: "${handle.name}"`);
      return;
    } catch (err) {
      if (err?.name === 'AbortError') return;
    }
  }
  triggerFileDownload(blob, fileName);
  showToast(`💾 Download "${fileName}" avviato`);
}

async function shareItem(type, item) {
  if (!item) return;
  if (type === 'diary') {
    await openDiaryShareModal(item);
    return;
  }

  let title = 'MemoBam';
  let bodyLines = [];
  let files = [];

  await withBusy('Preparazione condivisione...', async () => {
    const catName = getCategoryName(item.CategoryId);
    if (type === 'archive') {
      title = item.Title || item.OriginalFileName || 'Documento MemoBam';
      bodyLines.push(`📁 ${title}`);
      if (item.ArchivedAt) bodyLines.push(`📅 ${formatDateIt(item.ArchivedAt)} ${formatTimeIt(item.ArchivedAt)}`);
      if (catName) bodyLines.push(`🏷️ Categoria: ${catName}`);
      if (item.OriginalFileName) bodyLines.push(`📄 File: ${item.OriginalFileName}`);
      if (item.Notes) bodyLines.push(`\n${item.Notes}`);
      if (item.StoredRelativePath) {
        const scope = item._isDiaryAttachment ? true : false;
        const blob = await storage.getStoredFileBlob(item.StoredRelativePath, scope);
        if (blob) {
          files.push(new File([blob], item.OriginalFileName || 'documento', { type: blob.type || 'application/octet-stream' }));
        }
      }
    } else if (type === 'notes') {
      title = item.Title || 'Post-IT MemoBam';
      bodyLines.push(`📝 ${title}`);
      if (item.CreatedAt) bodyLines.push(`📅 ${formatDateIt(item.CreatedAt)} ${formatTimeIt(item.CreatedAt)}`);
      if (catName) bodyLines.push(`🏷️ Categoria: ${catName}`);
      if (item.Text) bodyLines.push(`\n${item.Text}`);
      files = await collectAttachmentsAsFiles(item.Attachments, 'notes');
    }
  });

  const text = bodyLines.join('\n');

  if (navigator.share) {
    try {
      const shareData = { title, text };
      if (files.length > 0 && navigator.canShare && navigator.canShare({ files })) {
        shareData.files = files;
      }
      await navigator.share(shareData);
      return;
    } catch (err) {
      if (err?.name === 'AbortError') return;
    }
  }

  try {
    await navigator.clipboard.writeText(text);
    showToast('📋 Testo copiato negli appunti per la condivisione');
  } catch {
    showToast('Condivisione non supportata su questo browser');
  }
}

async function convertItem(fromType, toType, id) {
  if (!id || fromType === toType) return;
  const labels = { archive: 'Archivio', diary: 'Diario', notes: 'Post-IT' };
  if (!confirm(`Vuoi spostare questo elemento da ${labels[fromType]} a ${labels[toType]}?`)) return;

  await withBusy(`Spostamento in ${labels[toType]}...`, async () => {
    if (fromType === 'archive') {
      const item = state.archive.find((i) => i.Id === id);
      if (!item) return;
      const blob = item.StoredRelativePath
        ? await storage.getStoredFileBlob(item.StoredRelativePath, false)
        : null;
      const fileObj = blob
        ? new File([blob], item.OriginalFileName || 'documento', { type: blob.type || 'application/octet-stream' })
        : null;

      if (toType === 'diary') {
        const text = item.Notes ? `${item.Title}\n${item.Notes}` : (item.Title || item.OriginalFileName);
        const dateStr = (item.ArchivedAt || '').slice(0, 10) || getTodayDateStr();
        const entry = await storage.addDiaryEntry(text, dateStr, null, item.CategoryId || null);
        if (fileObj) await storage.addDiaryAttachments(entry.Id, [fileObj]);
        if (!item.IsDone) await storage.setDiaryDone(entry.Id, false);
      } else if (toType === 'notes') {
        const title = item.Title || item.OriginalFileName || 'Post-IT';
        const text = item.Notes || item.OriginalFileName || title;
        const note = await storage.addNote(title, text, null, item.CategoryId || null);
        if (fileObj) await storage.addNoteAttachments(note.Id, [fileObj]);
        if (!item.IsDone) await storage.setNoteDone(note.Id, false);
      }
      await storage.deleteArchiveItem(item);
      els.editItemModal.classList.add('hidden');
    } else if (fromType === 'diary') {
      const entry = state.diary.find((e) => e.Id === id);
      if (!entry) return;
      const files = await collectAttachmentsAsFiles(entry.Attachments, true);
      const firstLine = (entry.Text || '').split(/\r?\n/)[0]?.trim() || 'Nota Diario';

      if (toType === 'archive') {
        const filesToArchive = files.length > 0
          ? files
          : [new File([entry.Text || ''], buildSafeFileName(firstLine, '.txt'), { type: 'text/plain' })];
        const added = await storage.addArchiveFiles(filesToArchive, firstLine.slice(0, 80), entry.Text || '', entry.CategoryId || null);
        if (!entry.IsDone) {
          for (const a of added) await storage.setArchiveDone(a.Id, false);
        }
      } else if (toType === 'notes') {
        const note = await storage.addNote(firstLine.slice(0, 60), entry.Text || '', entry.RichContentHtml || null, entry.CategoryId || null);
        if (files.length > 0) await storage.addNoteAttachments(note.Id, files);
        if (!entry.IsDone) await storage.setNoteDone(note.Id, false);
      }
      await storage.deleteDiaryEntry(entry.Id);
      els.diaryDetailModal.classList.add('hidden');
    } else if (fromType === 'notes') {
      const note = state.notes.find((n) => n.Id === id);
      if (!note) return;
      const files = await collectAttachmentsAsFiles(note.Attachments, 'notes');

      if (toType === 'archive') {
        const filesToArchive = files.length > 0
          ? files
          : [new File([note.Text || note.Title || ''], buildSafeFileName(note.Title || 'Post-IT', '.txt'), { type: 'text/plain' })];
        const added = await storage.addArchiveFiles(filesToArchive, note.Title || 'Post-IT', note.Text || '', note.CategoryId || null);
        if (!note.IsDone) {
          for (const a of added) await storage.setArchiveDone(a.Id, false);
        }
      } else if (toType === 'diary') {
        const text = note.Title ? `${note.Title}\n${note.Text}` : (note.Text || '');
        const richHtml = note.RichContentHtml
          ? (note.Title ? `<div><strong>${escapeHtml(note.Title)}</strong></div>${note.RichContentHtml}` : note.RichContentHtml)
          : null;
        const dateStr = (note.CreatedAt || '').slice(0, 10) || getTodayDateStr();
        const entry = await storage.addDiaryEntry(text, dateStr, richHtml, note.CategoryId || null);
        if (files.length > 0) await storage.addDiaryAttachments(entry.Id, files);
        if (!note.IsDone) await storage.setDiaryDone(entry.Id, false);
      }
      await storage.deleteNote(note.Id);
      els.noteDetailModal.classList.add('hidden');
    }

    await reloadData();
    switchSection(toType);
    showToast(`Spostato in ${labels[toType]}`);
  });
}

function renderNoteDetailAttachments(note) {
  const atts = note.Attachments || [];
  if (atts.length === 0) {
    els.noteDetailAttachmentsSection.classList.add('hidden');
    els.noteDetailAttachmentsList.innerHTML = '';
    return;
  }
  els.noteDetailAttachmentsSection.classList.remove('hidden');
  els.noteDetailAttachmentsList.innerHTML = atts
    .map((att) => `
      <span class="attach-chip">
        <button class="attach-open-btn js-note-att-open" data-note-id="${note.Id}" data-att-id="${att.Id}" type="button">
          📎 ${escapeHtml(att.FileName)}
        </button>
        <button class="attach-remove-btn js-note-detail-att-remove" data-note-id="${note.Id}" data-att-id="${att.Id}" type="button" title="Rimuovi allegato">✕</button>
      </span>`)
    .join('');
}

function renderDetailAttachments(entry) {
  const atts = entry.Attachments || [];
  if (atts.length === 0) {
    els.detailAttachmentsSection.classList.add('hidden');
    els.detailAttachmentsList.innerHTML = '';
    return;
  }
  els.detailAttachmentsSection.classList.remove('hidden');
  els.detailAttachmentsList.innerHTML = atts
    .map((att) => `
      <span class="attach-chip">
        <button class="attach-open-btn js-diary-att-open" data-entry-id="${entry.Id}" data-att-id="${att.Id}" type="button">
          ${att.IsDirectory ? '📁' : '📎'} ${escapeHtml(att.FileName)}
        </button>
        <button class="attach-remove-btn js-detail-att-remove" data-entry-id="${entry.Id}" data-att-id="${att.Id}" type="button" title="Rimuovi allegato">✕</button>
      </span>`)
    .join('');
}

async function renderSettingsPanels() {
  const folderSupported = storage.isFolderApiSupported();
  const hasSaved = await storage.hasSavedFolderHandle();
  const connected = storage.isFolderConnected();

  const html = `
    <div class="settings-group">
      <h4>📁 Cartella MemoBam (ChromeOS / Desktop)</h4>
      <p>${folderSupported
      ? connected
        ? `Collegata a <strong>${escapeHtml(storage.folderName)}</strong> (${storage.isReadOnlyFolder() ? 'Sola lettura' : 'Lettura e Scrittura'}): le modifiche e i file vengono salvati direttamente nella cartella compatibile con MemoBam PC.`
        : 'Collega la tua cartella MemoBam (es. OneDrive / Google Drive) per leggere e scrivere direttamente schede, diario, allegati e file Markdown.'
      : 'Su questo browser mobile i dati e i file sono salvati offline nella memoria locale (IndexedDB). Usa Importa/Esporta JSON qui sotto per sincronizzare.'
    }</p>
      <div class="settings-actions">
        ${folderSupported
      ? `<button class="btn btn-primary btn-sm js-connect-folder" type="button">📁 ${connected ? 'Cambia Cartella' : 'Collega Cartella'}</button>`
      : ''
    }
        ${folderSupported && !connected && hasSaved
      ? `<button class="btn btn-neutral btn-sm js-reconnect-folder" type="button">🔄 Riconnetti ultima cartella</button>`
      : ''
    }
        ${connected
      ? `<button class="btn btn-danger btn-sm js-disconnect-folder" type="button">Scollega</button>`
      : ''
    }
      </div>
    </div>

    <div class="settings-group">
      <h4>⬆️ Importa / ⬇️ Esporta Indici JSON</h4>
      <p>Importa <code>archivio_memobam.json</code> / <code>diario_index.json</code> oppure esporta i tuoi dati per il PC.</p>
      <div class="settings-actions">
        <label class="btn btn-primary btn-sm">
          📥 Importa JSON
          <input type="file" accept=".json,application/json" multiple class="hidden js-import-json">
        </label>
        <button class="btn btn-neutral btn-sm js-export-archive" type="button">📤 archivio_memobam.json</button>
        <button class="btn btn-neutral btn-sm js-export-diary" type="button">📤 diario_index.json</button>
        <button class="btn btn-neutral btn-sm js-export-all" type="button">💾 Backup Completo</button>
      </div>
    </div>

    <div class="settings-group">
      <h4>🏷️ Categorie Manuali</h4>
      <p>Crea e modifica le categorie per organizzare documenti, diario e Post-IT.</p>
      <div class="settings-actions">
        <button class="btn btn-primary btn-sm js-manage-categories" type="button">🏷️ Gestisci Categorie</button>
      </div>
    </div>

    <div class="settings-group">
      <h4>🧹 Manutenzione Cache Locale</h4>
      <p>Svuota i dati salvati in IndexedDB su questo dispositivo (non tocca eventuali cartelle collegate).</p>
      <div class="settings-actions">
        <button class="btn btn-danger-soft btn-sm js-clear-cache" type="button">Svuota cache locale</button>
      </div>
    </div>
  `;

  els.settingsContentMobile.innerHTML = html;
  els.settingsContentModal.innerHTML = html;
}

// ===== NAVIGATION =====

function switchSection(section) {
  state.activeSection = section;

  if (els.dropPaneHeading) {
    els.dropPaneHeading.textContent = section === 'diary' ? 'Allega documento' : 'Archivia documento';
  }

  // Desktop tabs
  els.archiveTabBtn.classList.toggle('active', section === 'archive');
  els.diaryTabBtn.classList.toggle('active', section === 'diary');
  els.notesTabBtn.classList.toggle('active', section === 'notes');
  els.archiveTabContent.classList.toggle('active', section === 'archive');
  els.diaryTabContent.classList.toggle('active', section === 'diary');
  els.notesTabContent.classList.toggle('active', section === 'notes');

  // Mobile bottom nav & panes
  document.querySelectorAll('.nav-btn').forEach((b) => b.classList.toggle('active', b.dataset.tab === section));
  if (section !== 'archive') {
    els.dropPane.classList.remove('mobile-active');
  }
  els.archiveTabContent.classList.toggle('mobile-active', section === 'archive');
  els.diaryTabContent.classList.toggle('mobile-active', section === 'diary');
  els.notesTabContent.classList.toggle('mobile-active', section === 'notes');
  els.settingsPane.classList.toggle('mobile-active', section === 'settings');

  if (section === 'pending') {
    state.pendingExpanded = true;
    renderPending();
    els.pendingBanner.scrollIntoView({ behavior: 'smooth' });
  } else if (section === 'settings') {
    renderSettingsPanels();
  }
}

// ===== EVENT BINDINGS =====

function bindEvents() {
  // Desktop section tabs
  els.archiveTabBtn.addEventListener('click', () => switchSection('archive'));
  els.diaryTabBtn.addEventListener('click', () => switchSection('diary'));
  els.notesTabBtn.addEventListener('click', () => switchSection('notes'));

  // Mobile bottom nav
  document.querySelectorAll('.nav-btn').forEach((btn) => {
    btn.addEventListener('click', () => switchSection(btn.dataset.tab));
  });
  els.mobileToggleDropBtn?.addEventListener('click', () => {
    const isOpen = els.dropPane.classList.toggle('mobile-active');
    els.mobileToggleDropBtn.textContent = isOpen
      ? '📥 Chiudi archiviazione ▴'
      : '📥 Archivia nuovo documento ▾';
  });

  // Theme toggle
  els.themeToggleBtn.addEventListener('click', () => {
    const curr = document.documentElement.getAttribute('data-theme');
    applyTheme(curr === 'dark' ? 'light' : 'dark');
  });

  // Top-level Global Search + Parallel Results Popup
  const triggerGlobalSearch = () => {
    renderArchive();
    renderDiary();
    renderGlobalSearchPopup(true);
  };
  els.globalSearchInput.addEventListener('input', () => {
    state.globalSearch = els.globalSearchInput.value.trim();
    triggerGlobalSearch();
  });
  els.globalDateInput.addEventListener('change', () => {
    state.globalDateFilter = els.globalDateInput.value;
    triggerGlobalSearch();
  });
  els.clearGlobalSearchBtn.addEventListener('click', () => {
    els.globalSearchInput.value = '';
    els.globalDateInput.value = '';
    state.globalSearch = '';
    state.globalDateFilter = '';
    els.globalSearchPopup.classList.add('hidden');
    renderArchive();
    renderDiary();
  });
  els.globalArchiveCountBtn.addEventListener('click', () => {
    renderGlobalSearchPopup(true);
  });
  els.globalDiaryCountBtn.addEventListener('click', () => {
    renderGlobalSearchPopup(true);
  });
  els.globalNotesCountBtn.addEventListener('click', () => {
    renderGlobalSearchPopup(true);
  });
  els.closeGlobalPopupTopBtn.addEventListener('click', () => els.globalSearchPopup.classList.add('hidden'));
  els.closeGlobalPopupFooterBtn.addEventListener('click', () => els.globalSearchPopup.classList.add('hidden'));
  els.globalSearchPopup.addEventListener('click', (e) => {
    if (e.target === els.globalSearchPopup) els.globalSearchPopup.classList.add('hidden');
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (!els.topbarMenuDropdown.classList.contains('hidden')) els.topbarMenuDropdown.classList.add('hidden');
      else if (!els.quickNotesDropdown.classList.contains('hidden')) els.quickNotesDropdown.classList.add('hidden');
      else if (!els.diaryShareModal.classList.contains('hidden')) closeDiaryShareModal();
      else if (!els.filePreviewModal.classList.contains('hidden')) closeFilePreview();
      else if (!els.categoriesModal.classList.contains('hidden')) els.categoriesModal.classList.add('hidden');
      else if (!els.diaryDetailModal.classList.contains('hidden')) els.diaryDetailModal.classList.add('hidden');
      else if (!els.noteDetailModal.classList.contains('hidden')) els.noteDetailModal.classList.add('hidden');
      else if (!els.creditsModal.classList.contains('hidden')) els.creditsModal.classList.add('hidden');
      else if (!els.globalSearchPopup.classList.contains('hidden')) els.globalSearchPopup.classList.add('hidden');
    } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'c' && !els.diaryShareModal.classList.contains('hidden')) {
      if (!window.getSelection()?.toString()) {
        e.preventDefault();
        copyDiaryShareScreenToClipboard();
      }
    }
  });

  // Left Topbar Menu Dropdown
  els.topbarMenuBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    const isHidden = els.topbarMenuDropdown.classList.toggle('hidden');
    els.topbarMenuBtn.setAttribute('aria-expanded', String(!isHidden));
  });
  document.addEventListener('click', (e) => {
    if (!els.topbarMenuDropdown.classList.contains('hidden') && !e.target.closest('.topbar-menu-wrap')) {
      els.topbarMenuDropdown.classList.add('hidden');
      els.topbarMenuBtn.setAttribute('aria-expanded', 'false');
    }
    if (!els.quickNotesDropdown.classList.contains('hidden') && !e.target.closest('.quick-notes-menu-wrap')) {
      els.quickNotesDropdown.classList.add('hidden');
      els.quickNotesToggleBtn.setAttribute('aria-expanded', 'false');
    }
  });

  // Credits & QR Code Modal
  els.creditsBtn.addEventListener('click', () => {
    els.topbarMenuDropdown.classList.add('hidden');
    els.creditsModal.classList.remove('hidden');
  });
  els.closeCreditsModalBtn.addEventListener('click', () => els.creditsModal.classList.add('hidden'));
  els.closeCreditsFooterBtn.addEventListener('click', () => els.creditsModal.classList.add('hidden'));
  els.creditsModal.addEventListener('click', (e) => {
    if (e.target === els.creditsModal) els.creditsModal.classList.add('hidden');
  });
  els.copyPwaUrlBtn.addEventListener('click', async () => {
    const url = 'https://ambruno1968.github.io/MemoBam/';
    try {
      await navigator.clipboard.writeText(url);
      showToast('Link MemoBam copiato negli appunti!');
    } catch {
      showToast(url);
    }
  });

  // Document Preview Modal actions
  els.previewShareBtn.addEventListener('click', async () => {
    const { ownerType, ownerId } = currentPreview;
    if (ownerType === 'archive') {
      const item = state.archive.find((i) => i.Id === ownerId);
      if (item) await shareItem('archive', item);
    } else if (ownerType === 'diary') {
      const entry = state.diary.find((d) => d.Id === ownerId);
      if (entry) await shareItem('diary', entry);
    } else if (ownerType === 'notes') {
      const note = state.notes.find((n) => n.Id === ownerId);
      if (note) await shareItem('notes', note);
    } else if (currentPreview.blob) {
      await shareItem('archive', { Title: currentPreview.fileName, OriginalFileName: currentPreview.fileName });
    }
  });
  els.previewCategorySelect.addEventListener('change', async () => {
    const { ownerType, ownerId } = currentPreview;
    if (!ownerId) return;
    const categoryId = els.previewCategorySelect.value || null;
    if (ownerType === 'archive') {
      const item = state.archive.find((i) => i.Id === ownerId);
      if (item) await storage.updateArchiveItem({ ...item, CategoryId: categoryId });
    } else if (ownerType === 'diary') {
      const entry = state.diary.find((d) => d.Id === ownerId);
      if (entry) await storage.updateDiaryEntry({ ...entry, CategoryId: categoryId });
    } else if (ownerType === 'notes') {
      const note = state.notes.find((n) => n.Id === ownerId);
      if (note) await storage.updateNote({ ...note, CategoryId: categoryId });
    }
    await reloadData();
    showToast('Categoria aggiornata');
  });
  els.closeFilePreviewTopBtn.addEventListener('click', closeFilePreview);
  els.filePreviewModal.addEventListener('click', (e) => {
    if (e.target === els.filePreviewModal) closeFilePreview();
  });
  els.previewSaveFileBtn.addEventListener('click', async () => {
    if (!currentPreview.blob) return;
    if (typeof window.showSaveFilePicker === 'function') {
      try {
        const ext = getExtension(currentPreview.fileName);
        const typedBlob = getTypedBlob(currentPreview.blob, currentPreview.fileName);
        const options = { suggestedName: currentPreview.fileName || 'documento' };
        if (ext && typedBlob.type && typedBlob.type !== 'application/octet-stream') {
          options.types = [{
            description: `File ${ext.toUpperCase()}`,
            accept: { [typedBlob.type.split(';')[0]]: [`.${ext}`] }
          }];
        }
        const handle = await window.showSaveFilePicker(options);
        const writable = await handle.createWritable();
        await writable.write(currentPreview.blob);
        await writable.close();
        showToast(`File salvato: "${handle.name}"`);
        return;
      } catch (err) {
        if (err?.name === 'AbortError') return;
      }
    }
    triggerFileDownload(currentPreview.blob, currentPreview.fileName);
    showToast(`Salvataggio di "${currentPreview.fileName}" avviato`);
  });
  els.previewOpenSystemBtn.addEventListener('click', async () => {
    if (!currentPreview.blob) return;
    const typedBlob = getTypedBlob(currentPreview.blob, currentPreview.fileName);
    const isMobileOrChromeOs = navigator.userAgentData?.mobile || /Android|iPhone|iPad|CrOS/i.test(navigator.userAgent);

    if (isMobileOrChromeOs) {
      try {
        const fileObj = new File([typedBlob], currentPreview.fileName, { type: typedBlob.type });
        if (navigator.canShare?.({ files: [fileObj] })) {
          await navigator.share({ files: [fileObj], title: currentPreview.fileName });
          return;
        }
      } catch (err) {
        if (err?.name === 'AbortError') return;
      }
    }

    const ext = getExtension(currentPreview.fileName);
    const browserInline = ['pdf', 'txt', 'html', 'htm', 'png', 'jpg', 'jpeg', 'gif', 'webp', 'svg', 'json', 'xml'].includes(ext);
    if (browserInline) {
      const url = URL.createObjectURL(typedBlob);
      window.open(url, '_blank', 'noopener');
      setTimeout(() => URL.revokeObjectURL(url), 60_000);
    } else {
      triggerFileDownload(typedBlob, currentPreview.fileName);
      showToast(`"${currentPreview.fileName}" scaricato: cliccalo nei Download (attiva "Apri sempre" per lanciarlo in automatico).`);
    }
  });

  // Quick Notes ("Note Pronte") Dropdown, Modal & Chips
  els.quickNotesToggleBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    const isHidden = els.quickNotesDropdown.classList.toggle('hidden');
    els.quickNotesToggleBtn.setAttribute('aria-expanded', String(!isHidden));
  });
  els.manageQuickNotesBtn.addEventListener('click', () => {
    els.quickNotesDropdown.classList.add('hidden');
    els.quickNotesToggleBtn.setAttribute('aria-expanded', 'false');
    resetQuickNoteEditMode();
    renderQuickNotesTable();
    els.quickNotesModal.classList.remove('hidden');
    els.quickNoteInput.focus();
  });
  els.closeQuickNotesModalBtn.addEventListener('click', () => els.quickNotesModal.classList.add('hidden'));
  els.closeQuickNotesFooterBtn.addEventListener('click', () => els.quickNotesModal.classList.add('hidden'));
  els.cancelQuickNoteEditBtn.addEventListener('click', resetQuickNoteEditMode);
  els.saveQuickNoteBtn.addEventListener('click', async () => {
    const text = els.quickNoteInput.value.trim();
    if (!text) {
      showToast('Inserisci il testo della nota pronta.');
      els.quickNoteInput.focus();
      return;
    }
    if (state.editingQuickNoteId) {
      await storage.updateQuickNote(state.editingQuickNoteId, text);
      resetQuickNoteEditMode();
      showToast('Nota pronta aggiornata');
    } else {
      await storage.addQuickNote(text);
      els.quickNoteInput.value = '';
      showToast('Nota pronta aggiunta');
    }
    state.quickNotes = await storage.getQuickNotes();
    renderQuickNotesChips();
    renderQuickNotesTable();
  });

  // Categories management modal & filters
  els.manageCategoriesBtn.addEventListener('click', () => {
    els.topbarMenuDropdown.classList.add('hidden');
    els.topbarMenuBtn.setAttribute('aria-expanded', 'false');
    openCategoriesModal();
  });
  els.closeCategoriesModalBtn.addEventListener('click', () => els.categoriesModal.classList.add('hidden'));
  els.closeCategoriesFooterBtn.addEventListener('click', () => els.categoriesModal.classList.add('hidden'));
  els.cancelCategoryEditBtn.addEventListener('click', resetCategoryEditMode);
  els.saveCategoryBtn.addEventListener('click', async () => {
    const name = els.categoryNameInput.value.trim();
    const color = els.categoryColorInput.value || '#3B82F6';
    const scopes = [];
    if (els.catScopeArchiveChk.checked) scopes.push('archive');
    if (els.catScopeDiaryChk.checked) scopes.push('diary');
    if (els.catScopeNotesChk.checked) scopes.push('notes');

    if (!name) {
      showToast('Inserisci il nome della categoria.');
      els.categoryNameInput.focus();
      return;
    }
    if (scopes.length === 0) {
      showToast('Seleziona almeno una funzione (Archivio, Diario o Post-IT).');
      return;
    }
    try {
      if (state.editingCategoryId) {
        await storage.updateCategory(state.editingCategoryId, name, color, scopes);
        resetCategoryEditMode();
        showToast('Categoria aggiornata');
      } else {
        await storage.addCategory(name, color, scopes);
        els.categoryNameInput.value = '';
        showToast('Categoria creata');
      }
      await reloadData();
      renderCategoriesTable();
    } catch (err) {
      showToast(err?.message || 'Errore salvataggio categoria');
    }
  });
  els.categoryNameInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      els.saveCategoryBtn.click();
    }
  });

  els.archiveCategoryFilter.addEventListener('change', () => {
    state.archiveCategoryFilter = els.archiveCategoryFilter.value;
    renderArchive();
  });
  els.diaryCategoryFilter.addEventListener('change', () => {
    state.diaryCategoryFilter = els.diaryCategoryFilter.value;
    renderDiary();
  });
  els.notesCategoryFilter.addEventListener('change', () => {
    state.notesCategoryFilter = els.notesCategoryFilter.value;
    renderNotes();
  });

  // Drop zone
  els.browseFilesBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    els.fileInput.click();
  });
  els.dropZone.addEventListener('click', () => els.fileInput.click());
  els.fileInput.addEventListener('change', async () => {
    await handleDroppedOrSelectedFiles(els.fileInput.files);
    els.fileInput.value = '';
  });

  els.dropZone.addEventListener('dragenter', (e) => {
    e.preventDefault();
    els.dropZone.classList.add('drag-over');
    els.dropZoneTitle.textContent = 'Rilascia per archiviare';
  });
  els.dropZone.addEventListener('dragover', (e) => {
    e.preventDefault();
    els.dropZone.classList.add('drag-over');
  });
  els.dropZone.addEventListener('dragleave', () => {
    els.dropZone.classList.remove('drag-over');
    els.dropZoneTitle.textContent = 'Trascina qui i documenti';
  });
  els.dropZone.addEventListener('drop', async (e) => {
    e.preventDefault();
    els.dropZone.classList.remove('drag-over');
    els.dropZoneTitle.textContent = 'Trascina qui i documenti';
    await handleDroppedOrSelectedFiles(e.dataTransfer?.files);
  });

  els.excludeDiaryAttachmentsChk.checked = state.excludeDiaryAttachments;
  els.excludeDiaryAttachmentsChk.addEventListener('change', () => {
    state.excludeDiaryAttachments = els.excludeDiaryAttachmentsChk.checked;
    localStorage.setItem('memobam_exclude_diary_att', String(state.excludeDiaryAttachments));
    renderArchive();
    if (!els.globalSearchPopup.classList.contains('hidden')) renderGlobalSearchPopup(false);
  });

  // Appunti composer & detail modal
  els.noteFmtBoldBtn.addEventListener('click', () => execEditorCmd(els.noteEditor, 'bold'));
  els.noteFmtItalicBtn.addEventListener('click', () => execEditorCmd(els.noteEditor, 'italic'));
  els.noteFmtBulletBtn.addEventListener('click', () => execEditorCmd(els.noteEditor, 'insertUnorderedList'));
  els.noteFmtCheckBtn.addEventListener('click', () => insertSecondaryCheckBox(els.noteEditor));
  els.noteDraftAttachBtn.addEventListener('click', () => els.noteDraftAttachInput.click());
  els.noteDraftAttachInput.addEventListener('change', () => {
    for (const file of Array.from(els.noteDraftAttachInput.files || [])) {
      if (!state.noteDraftAttachments.some((f) => f.name === file.name && f.size === file.size)) {
        state.noteDraftAttachments.push(file);
      }
    }
    els.noteDraftAttachInput.value = '';
    renderNoteDraftAttachments();
  });
  els.saveNoteBtn.addEventListener('click', async () => {
    let text = extractEditorPlainText(els.noteEditor);
    const title = els.noteTitleInput.value.trim();
    if (!title) {
      showToast('Il titolo del Post-IT è obbligatorio.');
      els.noteTitleInput.focus();
      return;
    }
    if (!text && state.noteDraftAttachments.length === 0) return;
    if (!text && state.noteDraftAttachments.length > 0) {
      text = `Allegati (${state.noteDraftAttachments.map((f) => f.name).join(', ')})`;
    }
    const richHtml = serializeEditorHtml(els.noteEditor);
    const categoryId = els.noteCategorySelect.value || null;
    try {
      const note = await withBusy('Salvataggio Post-IT...', async () => {
        const created = await storage.addNote(title, text, richHtml || null, categoryId);
        if (state.noteDraftAttachments.length > 0) {
          await storage.addNoteAttachments(created.Id, state.noteDraftAttachments);
          state.noteDraftAttachments = [];
          renderNoteDraftAttachments();
        }
        return created;
      });
      els.noteTitleInput.value = '';
      els.noteEditor.innerHTML = '';
      els.noteCategorySelect.value = '';
      await reloadData();
      showStatus(`Post-IT salvato (${formatDateIt(note.CreatedAt)} ${formatTimeIt(note.CreatedAt)})`);
    } catch (err) {
      showStatus(err?.message || 'Errore salvataggio Post-IT', true);
    }
  });

  els.closeNoteDetailModalBtn.addEventListener('click', () => els.noteDetailModal.classList.add('hidden'));
  els.cancelNoteDetailBtn.addEventListener('click', () => els.noteDetailModal.classList.add('hidden'));
  els.noteDetailShareBtn.addEventListener('click', async () => {
    const note = state.notes.find((n) => n.Id === state.detailNoteId);
    if (note) await shareItem('notes', note);
  });
  els.moveNoteToArchiveBtn.addEventListener('click', () => convertItem('notes', 'archive', state.detailNoteId));
  els.moveNoteToDiaryBtn.addEventListener('click', () => convertItem('notes', 'diary', state.detailNoteId));
  els.noteDetailBoldBtn.addEventListener('click', () => execEditorCmd(els.noteDetailEditor, 'bold'));
  els.noteDetailItalicBtn.addEventListener('click', () => execEditorCmd(els.noteDetailEditor, 'italic'));
  els.noteDetailBulletBtn.addEventListener('click', () => execEditorCmd(els.noteDetailEditor, 'insertUnorderedList'));
  els.noteDetailCheckBtn.addEventListener('click', () => insertSecondaryCheckBox(els.noteDetailEditor));
  els.noteDetailAttachBtn.addEventListener('click', () => els.noteDetailAttachInput.click());
  els.noteDetailAttachInput.addEventListener('change', async () => {
    const files = Array.from(els.noteDetailAttachInput.files || []);
    els.noteDetailAttachInput.value = '';
    if (!files.length || !state.detailNoteId) return;
    await storage.addNoteAttachments(state.detailNoteId, files);
    await reloadData();
    const updated = state.notes.find((n) => n.Id === state.detailNoteId);
    if (updated) renderNoteDetailAttachments(updated);
    showToast(`Collegati ${files.length} allegati`);
  });
  els.saveNoteDetailBtn.addEventListener('click', async () => {
    const text = extractEditorPlainText(els.noteDetailEditor);
    const title = els.noteDetailTitleInput.value.trim();
    if (!title) {
      showToast('Il titolo del Post-IT è obbligatorio.');
      els.noteDetailTitleInput.focus();
      return;
    }
    if (!text) {
      showToast('Il testo del Post-IT non può essere vuoto.');
      els.noteDetailEditor.focus();
      return;
    }
    const existing = state.notes.find((n) => n.Id === state.detailNoteId);
    if (!existing) return;
    await withBusy('Salvataggio modifiche...', () =>
      storage.updateNote({
        ...existing,
        Title: title,
        Text: text,
        RichContentHtml: serializeEditorHtml(els.noteDetailEditor),
        CategoryId: els.noteDetailCategorySelect.value || null,
        IsDone: els.noteDetailDoneChk.checked
      })
    );
    els.noteDetailModal.classList.add('hidden');
    await reloadData();
    showToast('Post-IT aggiornato');
  });

  els.noteEntryAttachInput.addEventListener('change', async () => {
    const files = Array.from(els.noteEntryAttachInput.files || []);
    els.noteEntryAttachInput.value = '';
    if (!files.length || !state.pendingAttachNoteId) return;
    try {
      await storage.addNoteAttachments(state.pendingAttachNoteId, files);
      await reloadData();
      showStatus(files.length === 1 ? `Allegato "${files[0].name}" collegato.` : `Collegati ${files.length} allegati.`);
    } catch (err) {
      showStatus(err?.message || 'Errore allegato appunto', true);
    }
    state.pendingAttachNoteId = null;
  });

  els.notesList.addEventListener('dragover', (e) => {
    const row = e.target.closest('.js-note-row');
    if (!row) return;
    e.preventDefault();
    row.classList.add('drag-over');
  });
  els.notesList.addEventListener('dragleave', (e) => {
    const row = e.target.closest('.js-note-row');
    if (row) row.classList.remove('drag-over');
  });
  els.notesList.addEventListener('drop', async (e) => {
    const row = e.target.closest('.js-note-row');
    if (!row) return;
    e.preventDefault();
    row.classList.remove('drag-over');
    const files = Array.from(e.dataTransfer?.files || []);
    if (!files.length) return;
    try {
      await storage.addNoteAttachments(row.dataset.id, files);
      await reloadData();
      showStatus(files.length === 1 ? `Allegato "${files[0].name}" collegato.` : `Collegati ${files.length} allegati.`);
    } catch (err) {
      showStatus(err?.message || 'Errore allegato appunto', true);
    }
  });

  // Diary date controls
  els.diaryDateInput.value = state.diaryDateFilter;
  els.diaryDateInput.addEventListener('change', () => {
    state.diaryDateFilter = els.diaryDateInput.value;
    renderDiary();
  });
  els.diaryTodayBtn.addEventListener('click', () => {
    state.diaryDateFilter = getTodayDateStr();
    els.diaryDateInput.value = state.diaryDateFilter;
    renderDiary();
  });
  els.diaryAllDaysBtn.addEventListener('click', () => {
    state.diaryDateFilter = '';
    els.diaryDateInput.value = '';
    renderDiary();
  });

  els.fmtBoldBtn.addEventListener('click', () => execEditorCmd(els.diaryEditor, 'bold'));
  els.fmtItalicBtn.addEventListener('click', () => execEditorCmd(els.diaryEditor, 'italic'));
  els.fmtBulletBtn.addEventListener('click', () => execEditorCmd(els.diaryEditor, 'insertUnorderedList'));
  els.fmtCheckBtn.addEventListener('click', () => insertSecondaryCheckBox(els.diaryEditor));

  els.draftAttachBtn.addEventListener('click', () => els.draftAttachInput.click());
  els.draftAttachInput.addEventListener('change', () => {
    for (const file of Array.from(els.draftAttachInput.files || [])) {
      if (!state.draftAttachments.some((f) => f.name === file.name && f.size === file.size)) {
        state.draftAttachments.push(file);
      }
    }
    els.draftAttachInput.value = '';
    renderDraftAttachments();
  });

  els.saveDiaryBtn.addEventListener('click', async () => {
    let text = extractEditorPlainText(els.diaryEditor);
    if (!text && state.draftAttachments.length === 0) return;

    if (!text && state.draftAttachments.length > 0) {
      text = `Allegati (${state.draftAttachments.map((f) => f.name).join(', ')})`;
    }

    const richHtml = serializeEditorHtml(els.diaryEditor);
    const categoryId = els.diaryCategorySelect.value || null;
    const todayStr = getTodayDateStr();
    try {
      const entry = await withBusy('Salvataggio nota diario...', async () => {
        const created = await storage.addDiaryEntry(
          text,
          todayStr,
          richHtml || null,
          categoryId
        );
        if (state.draftAttachments.length > 0) {
          await storage.addDiaryAttachments(created.Id, state.draftAttachments);
          state.draftAttachments = [];
          renderDraftAttachments();
        }
        return created;
      });
      els.diaryEditor.innerHTML = '';
      els.diaryCategorySelect.value = '';
      if (state.diaryDateFilter && state.diaryDateFilter !== todayStr) {
        state.diaryDateFilter = todayStr;
        els.diaryDateInput.value = todayStr;
      }
      await reloadData();
      showStatus(`Diario registrato (${formatDateIt(entry.Timestamp)} ${formatTimeIt(entry.Timestamp)})`);
    } catch (err) {
      showStatus(err?.message || 'Errore salvataggio diario', true);
    }
  });

  // Pending alerts toggle
  els.pendingToggleBtn.addEventListener('click', () => {
    state.pendingExpanded = !state.pendingExpanded;
    renderPending();
  });

  // Folder & Settings modals
  const connectFolderAction = async () => {
    try {
      if (!storage.isFolderConnected() && storage.getPendingReconnectFolderName()) {
        const ok = await withBusy('Riconnessione cartella...', () => storage.reconnectSavedFolder());
        if (ok) {
          await reloadData();
          await renderSettingsPanels();
          showToast(`Cartella riconnessa: ${storage.folderName}`);
          return;
        }
      }
      const res = await withBusy('Connessione cartella...', () => storage.connectFolder());
      await reloadData();
      await renderSettingsPanels();
      showToast(`Cartella collegata (${res.writable ? 'Lettura/Scrittura' : 'Sola lettura'}): ${res.name}`);
    } catch (err) {
      if (err?.name !== 'AbortError') showToast(err?.message || 'Errore connessione cartella');
    }
  };
  els.connectFolderBtn.addEventListener('click', () => {
    els.topbarMenuDropdown.classList.add('hidden');
    els.topbarMenuBtn.setAttribute('aria-expanded', 'false');
    connectFolderAction();
  });
  els.changePathBtn.addEventListener('click', async () => {
    await renderSettingsPanels();
    els.settingsModal.classList.remove('hidden');
  });
  els.settingsOpenBtn.addEventListener('click', async () => {
    els.topbarMenuDropdown.classList.add('hidden');
    els.topbarMenuBtn.setAttribute('aria-expanded', 'false');
    await renderSettingsPanels();
    els.settingsModal.classList.remove('hidden');
  });
  els.closeSettingsModalBtn.addEventListener('click', () => els.settingsModal.classList.add('hidden'));

  // Edit Archive Item Modal
  els.closeEditItemModalBtn.addEventListener('click', () => els.editItemModal.classList.add('hidden'));
  els.cancelEditItemBtn.addEventListener('click', () => els.editItemModal.classList.add('hidden'));
  els.editItemShareBtn.addEventListener('click', async () => {
    const item = state.archive.find((i) => i.Id === state.editingArchiveId);
    if (item) await shareItem('archive', item);
  });
  els.moveArchiveToDiaryBtn.addEventListener('click', () => convertItem('archive', 'diary', state.editingArchiveId));
  els.moveArchiveToNoteBtn.addEventListener('click', () => convertItem('archive', 'notes', state.editingArchiveId));
  els.saveEditItemBtn.addEventListener('click', async () => {
    const title = els.editItemTitleInput.value.trim();
    if (!title) {
      showToast('Il titolo non può essere vuoto.');
      els.editItemTitleInput.focus();
      return;
    }
    const existing = state.archive.find((i) => i.Id === state.editingArchiveId);
    if (!existing) return;
    await withBusy('Salvataggio scheda...', () =>
      storage.updateArchiveItem({
        ...existing,
        Title: title,
        Notes: els.editItemNotesInput.value.trim(),
        CategoryId: els.editItemCategorySelect.value || null
      })
    );
    els.editItemModal.classList.add('hidden');
    await reloadData();
    showToast('Scheda aggiornata');
  });

  // Diary Detail Modal
  els.closeDiaryDetailModalBtn.addEventListener('click', () => els.diaryDetailModal.classList.add('hidden'));
  els.cancelDiaryDetailBtn.addEventListener('click', () => els.diaryDetailModal.classList.add('hidden'));
  els.detailShareBtn.addEventListener('click', async () => {
    const entry = state.diary.find((e) => e.Id === state.detailDiaryId);
    if (!entry) return;
    const liveHtml = serializeEditorHtml(els.detailEditor);
    const liveText = extractEditorPlainText(els.detailEditor);
    await shareItem('diary', {
      ...entry,
      IsDone: els.detailDoneChk.checked,
      CategoryId: els.detailCategorySelect.value || null,
      RichContentHtml: liveHtml || entry.RichContentHtml,
      Text: liveText || entry.Text
    });
  });

  // Diary Share Screen Modal
  els.closeDiaryShareModalBtn.addEventListener('click', closeDiaryShareModal);
  els.cancelDiaryShareBtn.addEventListener('click', closeDiaryShareModal);
  els.diaryShareModal.addEventListener('click', (e) => {
    if (e.target === els.diaryShareModal) closeDiaryShareModal();
  });
  els.diaryShareThemeBtn.addEventListener('click', async () => {
    diaryShareState.cardTheme = diaryShareState.cardTheme === 'dark' ? 'light' : 'dark';
    await refreshDiaryShareCardPreview();
  });
  els.diaryShareCopyImgBtn.addEventListener('click', copyDiaryShareScreenToClipboard);
  els.diaryShareDownloadBtn.addEventListener('click', saveDiaryShareScreenPng);
  els.diaryShareCopyTextBtn.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(diaryShareState.shareText || '');
      showToast('📋 Testo della nota copiato negli appunti');
    } catch {
      showToast('Impossibile copiare il testo negli appunti');
    }
  });
  els.diaryShareSystemBtn.addEventListener('click', async () => {
    if (!navigator.share) return;
    // Files are already prepared in memory so user activation is preserved synchronously on PC
    const candidateFiles = [
      ...(diaryShareState.pngFile ? [diaryShareState.pngFile] : []),
      ...(diaryShareState.attachmentFiles || [])
    ];
    try {
      if (candidateFiles.length > 0 && navigator.canShare?.({ files: candidateFiles })) {
        await navigator.share({
          title: diaryShareState.shareTitle,
          text: diaryShareState.shareText,
          files: candidateFiles
        });
        return;
      }
      if (diaryShareState.pngFile && navigator.canShare?.({ files: [diaryShareState.pngFile] })) {
        await navigator.share({
          title: diaryShareState.shareTitle,
          files: [diaryShareState.pngFile]
        });
        return;
      }
      await navigator.share({
        title: diaryShareState.shareTitle,
        text: diaryShareState.shareText
      });
    } catch (err) {
      if (err?.name === 'AbortError') return;
      await copyDiaryShareScreenToClipboard();
    }
  });
  els.moveDiaryToArchiveBtn.addEventListener('click', () => convertItem('diary', 'archive', state.detailDiaryId));
  els.moveDiaryToNoteBtn.addEventListener('click', () => convertItem('diary', 'notes', state.detailDiaryId));
  els.detailBoldBtn.addEventListener('click', () => execEditorCmd(els.detailEditor, 'bold'));
  els.detailItalicBtn.addEventListener('click', () => execEditorCmd(els.detailEditor, 'italic'));
  els.detailBulletBtn.addEventListener('click', () => execEditorCmd(els.detailEditor, 'insertUnorderedList'));
  els.detailCheckBtn.addEventListener('click', () => insertSecondaryCheckBox(els.detailEditor));
  els.detailAttachBtn.addEventListener('click', () => els.detailAttachInput.click());
  els.detailAttachInput.addEventListener('change', async () => {
    const files = Array.from(els.detailAttachInput.files || []);
    els.detailAttachInput.value = '';
    if (!files.length || !state.detailDiaryId) return;
    await storage.addDiaryAttachments(state.detailDiaryId, files);
    await reloadData();
    const updated = state.diary.find((e) => e.Id === state.detailDiaryId);
    if (updated) renderDetailAttachments(updated);
    showToast(`Collegati ${files.length} allegati`);
  });
  els.saveDiaryDetailBtn.addEventListener('click', async () => {
    const text = extractEditorPlainText(els.detailEditor);
    if (!text) {
      showToast('Il testo della nota non può essere vuoto.');
      els.detailEditor.focus();
      return;
    }
    const existing = state.diary.find((e) => e.Id === state.detailDiaryId);
    if (!existing) return;
    await withBusy('Salvataggio modifiche...', () =>
      storage.updateDiaryEntry({
        ...existing,
        Text: text,
        RichContentHtml: serializeEditorHtml(els.detailEditor),
        CategoryId: els.detailCategorySelect.value || null,
        IsDone: els.detailDoneChk.checked
      })
    );
    els.diaryDetailModal.classList.add('hidden');
    await reloadData();
    showToast('Nota del diario aggiornata');
  });

  // Hidden file input for attaching to an existing diary row
  els.entryAttachInput.addEventListener('change', async () => {
    const files = Array.from(els.entryAttachInput.files || []);
    els.entryAttachInput.value = '';
    if (!files.length || !state.pendingAttachEntryId) return;
    try {
      await storage.addDiaryAttachments(state.pendingAttachEntryId, files);
      await reloadData();
      showStatus(files.length === 1 ? `Allegato "${files[0].name}" collegato.` : `Collegati ${files.length} allegati.`);
    } catch (err) {
      showStatus(err?.message || 'Errore allegato diario', true);
    }
    state.pendingAttachEntryId = null;
  });

  // Drag & Drop directly on diary rows
  els.diaryList.addEventListener('dragover', (e) => {
    const row = e.target.closest('.js-diary-row');
    if (!row) return;
    e.preventDefault();
    row.classList.add('drag-over');
  });
  els.diaryList.addEventListener('dragleave', (e) => {
    const row = e.target.closest('.js-diary-row');
    if (row) row.classList.remove('drag-over');
  });
  els.diaryList.addEventListener('drop', async (e) => {
    const row = e.target.closest('.js-diary-row');
    if (!row) return;
    e.preventDefault();
    row.classList.remove('drag-over');
    const files = Array.from(e.dataTransfer?.files || []);
    if (!files.length) return;
    try {
      await storage.addDiaryAttachments(row.dataset.id, files);
      await reloadData();
      showStatus(files.length === 1 ? `Allegato "${files[0].name}" collegato.` : `Collegati ${files.length} allegati.`);
    } catch (err) {
      showStatus(err?.message || 'Errore allegato diario', true);
    }
  });

  // Delegated click & change events across cards, pending banner, and settings
  document.body.addEventListener('click', async (e) => {
    const target = e.target;

    // Global search popup row clicks (open matching item without closing popup)
    if (target.closest('.js-popup-archive-row')) {
      const id = target.closest('.js-popup-archive-row').dataset.id;
      const item = getUnifiedArchive().find((i) => i.Id === id);
      if (item) {
        await openStoredFile(item.StoredRelativePath, item.OriginalFileName, item._isDiaryAttachment);
      }
      return;
    }
    if (target.closest('.js-popup-diary-row')) {
      const id = target.closest('.js-popup-diary-row').dataset.id;
      const entry = state.diary.find((d) => d.Id === id);
      if (entry) {
        openDiaryDetailModal(entry);
      }
      return;
    }
    if (target.closest('.js-popup-notes-row')) {
      const id = target.closest('.js-popup-notes-row').dataset.id;
      const note = state.notes.find((n) => n.Id === id);
      if (note) {
        openNoteDetailModal(note);
      }
      return;
    }

    // Pending actions
    if (target.closest('.js-pending-done')) {
      const btn = target.closest('.js-pending-done');
      const { type, id } = btn.dataset;
      if (type === 'archive') await storage.setArchiveDone(id, true);
      else if (type === 'diary') await storage.setDiaryDone(id, true);
      else if (type === 'notes') await storage.setNoteDone(id, true);
      await reloadData();
      return;
    }
    if (target.closest('.js-pending-open') || target.closest('.pending-row')) {
      const el = target.closest('.js-pending-open') || target.closest('.pending-row');
      await openPendingItem(el.dataset.type, el.dataset.id);
      return;
    }

    // Archive card actions
    if (target.closest('.js-archive-open')) {
      const id = target.closest('.js-archive-open').dataset.id;
      const item = getUnifiedArchive().find((i) => i.Id === id);
      if (item) await openStoredFile(item.StoredRelativePath, item.OriginalFileName, item._isDiaryAttachment);
      return;
    }
    if (target.closest('.js-archive-edit')) {
      const id = target.closest('.js-archive-edit').dataset.id;
      const item = getUnifiedArchive().find((i) => i.Id === id);
      if (!item) return;
      if (item._isDiaryAttachment && item._linkedEntry) {
        openDiaryDetailModal(item._linkedEntry);
      } else {
        openEditArchiveModal(item);
      }
      return;
    }
    if (target.closest('.js-archive-share')) {
      const id = target.closest('.js-archive-share').dataset.id;
      const item = getUnifiedArchive().find((i) => i.Id === id);
      if (item) await shareItem('archive', item);
      return;
    }
    if (target.closest('.js-archive-delete')) {
      const id = target.closest('.js-archive-delete').dataset.id;
      const item = getUnifiedArchive().find((i) => i.Id === id);
      if (!item) return;
      if (item._isDiaryAttachment && item._linkedEntry && item._linkedAttachment) {
        if (confirm(`Vuoi eliminare l'allegato "${item._linkedAttachment.FileName}" dalla riga del diario?`)) {
          await storage.removeDiaryAttachment(item._linkedEntry.Id, item._linkedAttachment.Id);
          await reloadData();
          showStatus(`Allegato "${item._linkedAttachment.FileName}" eliminato.`);
        }
      } else if (confirm(`Vuoi eliminare la scheda "${item.Title}"?`)) {
        await storage.deleteArchiveItem(item);
        await reloadData();
        showStatus(`Scheda "${item.Title}" eliminata.`);
      }
      return;
    }
    if (target.closest('#archiveList .item-card') && !target.closest('.done-checkbox, .card-actions')) {
      if (window.getSelection()?.toString()) return;
      const id = target.closest('.item-card').dataset.id;
      const item = getUnifiedArchive().find((i) => i.Id === id);
      if (item) await openStoredFile(item.StoredRelativePath, item.OriginalFileName, item._isDiaryAttachment);
      return;
    }

    // Draft attachment remove
    if (target.closest('.js-remove-draft-att')) {
      const idx = Number(target.closest('.js-remove-draft-att').dataset.idx);
      state.draftAttachments.splice(idx, 1);
      renderDraftAttachments();
      return;
    }

    // Categories table & settings actions
    if (target.closest('.js-manage-categories')) {
      els.settingsModal.classList.add('hidden');
      openCategoriesModal();
      return;
    }
    if (target.closest('.js-cat-edit')) {
      const id = target.closest('.js-cat-edit').dataset.id;
      const cat = state.categories.find((c) => c.Id === id);
      if (cat) {
        const scopes = getCategoryScopes(cat);
        state.editingCategoryId = cat.Id;
        els.categoryNameInput.value = cat.Name;
        els.categoryColorInput.value = /^#[0-9a-fA-F]{6}$/.test(cat.Color || '') ? cat.Color : '#3B82F6';
        els.catScopeArchiveChk.checked = scopes.includes('archive');
        els.catScopeDiaryChk.checked = scopes.includes('diary');
        els.catScopeNotesChk.checked = scopes.includes('notes');
        els.saveCategoryBtn.textContent = '💾 Salva';
        els.cancelCategoryEditBtn.classList.remove('hidden');
        els.categoryNameInput.focus();
      }
      return;
    }
    if (target.closest('.js-cat-delete')) {
      const id = target.closest('.js-cat-delete').dataset.id;
      const cat = state.categories.find((c) => c.Id === id);
      if (cat && confirm(`Vuoi eliminare la categoria "${cat.Name}"?`)) {
        if (state.editingCategoryId === id) resetCategoryEditMode();
        await storage.deleteCategory(id);
        await reloadData();
        renderCategoriesTable();
        showToast('Categoria eliminata');
      }
      return;
    }

    // Quick Notes chips & table actions
    if (target.closest('.js-quick-note-chip')) {
      const id = target.closest('.js-quick-note-chip').dataset.id;
      const note = state.quickNotes.find((n) => n.Id === id);
      els.quickNotesDropdown.classList.add('hidden');
      els.quickNotesToggleBtn.setAttribute('aria-expanded', 'false');
      if (note) insertTextIntoDiaryEditor(note.Text);
      return;
    }
    if (target.closest('.js-qn-use')) {
      const id = target.closest('.js-qn-use').dataset.id;
      const note = state.quickNotes.find((n) => n.Id === id);
      if (note) {
        insertTextIntoDiaryEditor(note.Text);
        els.quickNotesModal.classList.add('hidden');
      }
      return;
    }
    if (target.closest('.js-qn-edit')) {
      const id = target.closest('.js-qn-edit').dataset.id;
      const note = state.quickNotes.find((n) => n.Id === id);
      if (note) {
        state.editingQuickNoteId = note.Id;
        els.quickNoteInput.value = note.Text;
        els.saveQuickNoteBtn.textContent = '💾 Salva';
        els.cancelQuickNoteEditBtn.classList.remove('hidden');
        els.quickNoteInput.focus();
      }
      return;
    }
    if (target.closest('.js-qn-delete')) {
      const id = target.closest('.js-qn-delete').dataset.id;
      const note = state.quickNotes.find((n) => n.Id === id);
      if (note && confirm(`Vuoi eliminare la nota pronta "${note.Text}"?`)) {
        if (state.editingQuickNoteId === id) resetQuickNoteEditMode();
        await storage.deleteQuickNote(id);
        state.quickNotes = await storage.getQuickNotes();
        renderQuickNotesChips();
        renderQuickNotesTable();
      }
      return;
    }

    // Appunti actions
    if (target.closest('.js-remove-note-draft-att')) {
      const idx = Number(target.closest('.js-remove-note-draft-att').dataset.idx);
      state.noteDraftAttachments.splice(idx, 1);
      renderNoteDraftAttachments();
      return;
    }
    if (target.closest('.js-note-open')) {
      const id = target.closest('.js-note-open').dataset.id;
      const note = state.notes.find((n) => n.Id === id);
      if (note) openNoteDetailModal(note);
      return;
    }
    if (target.closest('.js-note-attach')) {
      state.pendingAttachNoteId = target.closest('.js-note-attach').dataset.id;
      els.noteEntryAttachInput.click();
      return;
    }
    if (target.closest('.js-note-share')) {
      const id = target.closest('.js-note-share').dataset.id;
      const note = state.notes.find((n) => n.Id === id);
      if (note) await shareItem('notes', note);
      return;
    }
    if (target.closest('.js-note-delete')) {
      const id = target.closest('.js-note-delete').dataset.id;
      const note = state.notes.find((n) => n.Id === id);
      if (!note) return;
      const extra = (note.Attachments || []).length > 0
        ? `\n\nVerranno eliminati anche i ${note.Attachments.length} allegati collegati.`
        : '';
      if (confirm(`Vuoi eliminare questo Post-IT?\n\n"${note.Title || note.Text}"${extra}`)) {
        await storage.deleteNote(id);
        await reloadData();
      }
      return;
    }
    if (target.closest('.js-note-att-open')) {
      const btn = target.closest('.js-note-att-open');
      const note = state.notes.find((n) => n.Id === btn.dataset.noteId);
      const att = note?.Attachments?.find((a) => a.Id === btn.dataset.attId);
      if (att) await openStoredFile(att.StoredRelativePath, att.FileName, 'notes');
      return;
    }
    if (target.closest('.js-note-att-remove')) {
      const btn = target.closest('.js-note-att-remove');
      const note = state.notes.find((n) => n.Id === btn.dataset.noteId);
      const att = note?.Attachments?.find((a) => a.Id === btn.dataset.attId);
      if (att && confirm(`Vuoi eliminare l'allegato "${att.FileName}" da questo Post-IT?`)) {
        await storage.removeNoteAttachment(note.Id, att.Id);
        await reloadData();
      }
      return;
    }
    if (target.closest('.js-note-detail-att-remove')) {
      const btn = target.closest('.js-note-detail-att-remove');
      const note = state.notes.find((n) => n.Id === btn.dataset.noteId);
      const att = note?.Attachments?.find((a) => a.Id === btn.dataset.attId);
      if (att && confirm(`Vuoi eliminare l'allegato "${att.FileName}"?`)) {
        await storage.removeNoteAttachment(note.Id, att.Id);
        await reloadData();
        const updated = state.notes.find((n) => n.Id === note.Id);
        if (updated) renderNoteDetailAttachments(updated);
      }
      return;
    }
    if (target.closest('.js-note-row') && !target.closest('.done-checkbox, .diary-inline-check, .card-actions, .attach-chip')) {
      if (window.getSelection()?.toString()) return;
      const id = target.closest('.js-note-row').dataset.id;
      const note = state.notes.find((n) => n.Id === id);
      if (note) openNoteDetailModal(note);
      return;
    }

    // Diary card actions
    if (target.closest('.js-diary-open')) {
      const id = target.closest('.js-diary-open').dataset.id;
      const entry = state.diary.find((d) => d.Id === id);
      if (entry) openDiaryDetailModal(entry);
      return;
    }
    if (target.closest('.js-diary-attach')) {
      state.pendingAttachEntryId = target.closest('.js-diary-attach').dataset.id;
      els.entryAttachInput.click();
      return;
    }
    if (target.closest('.js-diary-share')) {
      const id = target.closest('.js-diary-share').dataset.id;
      const entry = state.diary.find((d) => d.Id === id);
      if (entry) await shareItem('diary', entry);
      return;
    }
    if (target.closest('.js-diary-delete')) {
      const id = target.closest('.js-diary-delete').dataset.id;
      const entry = state.diary.find((d) => d.Id === id);
      if (!entry) return;
      const extra = (entry.Attachments || []).length > 0
        ? `\n\nVerranno eliminati anche i ${entry.Attachments.length} allegati collegati.`
        : '';
      if (confirm(`Vuoi eliminare questa registrazione dal diario?\n\n"${entry.Text}"${extra}`)) {
        await storage.deleteDiaryEntry(id);
        await reloadData();
      }
      return;
    }
    if (target.closest('.js-diary-att-open')) {
      const btn = target.closest('.js-diary-att-open');
      const entry = state.diary.find((d) => d.Id === btn.dataset.entryId);
      const att = entry?.Attachments?.find((a) => a.Id === btn.dataset.attId);
      if (att) await openStoredFile(att.StoredRelativePath, att.FileName, true);
      return;
    }
    if (target.closest('.js-diary-att-remove')) {
      const btn = target.closest('.js-diary-att-remove');
      const entry = state.diary.find((d) => d.Id === btn.dataset.entryId);
      const att = entry?.Attachments?.find((a) => a.Id === btn.dataset.attId);
      if (att && confirm(`Vuoi eliminare l'allegato "${att.FileName}" da questa riga del diario?`)) {
        await storage.removeDiaryAttachment(entry.Id, att.Id);
        await reloadData();
      }
      return;
    }
    if (target.closest('.js-diary-row') && !target.closest('.done-checkbox, .diary-inline-check, .card-actions, .attach-chip')) {
      if (window.getSelection()?.toString()) return;
      const id = target.closest('.js-diary-row').dataset.id;
      const entry = state.diary.find((d) => d.Id === id);
      if (entry) openDiaryDetailModal(entry);
      return;
    }
    if (target.closest('.js-detail-att-remove')) {
      const btn = target.closest('.js-detail-att-remove');
      const entry = state.diary.find((d) => d.Id === btn.dataset.entryId);
      const att = entry?.Attachments?.find((a) => a.Id === btn.dataset.attId);
      if (att && confirm(`Vuoi eliminare l'allegato "${att.FileName}"?`)) {
        await storage.removeDiaryAttachment(entry.Id, att.Id);
        await reloadData();
        const updated = state.diary.find((d) => d.Id === entry.Id);
        if (updated) renderDetailAttachments(updated);
      }
      return;
    }

    // Settings actions
    if (target.closest('.js-connect-folder')) {
      await connectFolderAction();
    } else if (target.closest('.js-reconnect-folder')) {
      if (await storage.reconnectSavedFolder()) {
        await reloadData();
        await renderSettingsPanels();
        showToast('Cartella riconnessa!');
      }
    } else if (target.closest('.js-disconnect-folder')) {
      await storage.disconnectFolder();
      await reloadData();
      await renderSettingsPanels();
      showToast('Cartella scollegata');
    } else if (target.closest('.js-export-archive')) {
      downloadJsonFile('archivio_memobam.json', state.archive);
    } else if (target.closest('.js-export-diary')) {
      downloadJsonFile('diario_index.json', state.diary);
    } else if (target.closest('.js-export-all')) {
      downloadJsonFile(`memobam_backup_${getTodayDateStr()}.json`, {
        archive: state.archive,
        diary: state.diary,
        notes: state.notes,
        categories: state.categories
      });
    } else if (target.closest('.js-clear-cache')) {
      if (confirm('Svuotare i dati e i file salvati in cache su questo dispositivo?')) {
        await storage.clearLocalCache();
        await reloadData();
        showToast('Cache locale svuotata');
      }
    }
  });

  // Checkbox changes (Done & Import JSON)
  document.body.addEventListener('change', async (e) => {
    const target = e.target;
    if (target.classList.contains('js-archive-done')) {
      const id = target.dataset.id;
      const item = getUnifiedArchive().find((i) => i.Id === id);
      if (!item) return;
      if (item._isDiaryAttachment && item._linkedEntry) {
        await storage.setDiaryDone(item._linkedEntry.Id, target.checked);
      } else {
        await storage.setArchiveDone(id, target.checked);
      }
      await reloadData();
    } else if (target.classList.contains('js-diary-done')) {
      await storage.setDiaryDone(target.dataset.id, target.checked);
      await reloadData();
    } else if (target.classList.contains('js-note-done')) {
      await storage.setNoteDone(target.dataset.id, target.checked);
      await reloadData();
    } else if (target.classList.contains('diary-inline-check')) {
      const card = target.closest('.item-card');
      const bodyEl = card?.querySelector('.diary-text');
      const ownerType = target.dataset.ownerType || (card?.classList.contains('js-note-row') ? 'notes' : 'diary');
      const ownerId = target.dataset.ownerId || card?.dataset.id;
      if (!bodyEl || !ownerId) return;

      const updatedHtml = serializeEditorHtml(bodyEl);
      const updatedText = extractEditorPlainText(bodyEl);
      if (ownerType === 'notes') {
        const existing = state.notes.find((n) => n.Id === ownerId);
        if (existing) {
          await storage.updateNote({ ...existing, Text: updatedText, RichContentHtml: updatedHtml });
          await reloadData();
        }
      } else {
        const existing = state.diary.find((d) => d.Id === ownerId);
        if (existing) {
          await storage.updateDiaryEntry({ ...existing, Text: updatedText, RichContentHtml: updatedHtml });
          await reloadData();
        }
      }
    } else if (target.classList.contains('js-import-json')) {
      const files = Array.from(target.files || []);
      if (!files.length) return;
      let totalArc = 0;
      let totalDia = 0;
      try {
        await withBusy('Importazione dati...', async () => {
          for (const file of files) {
            const res = await storage.importJsonText(await file.text(), true);
            totalArc += res.importedArchive;
            totalDia += res.importedDiary;
          }
          await reloadData();
        });
        els.settingsModal.classList.add('hidden');
        showToast(`Importati ${totalArc} documenti e ${totalDia} voci diario`);
      } catch {
        showToast('Errore: file JSON non valido');
      }
      target.value = '';
    }
  });

  // PWA Install prompt
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    state.deferredInstallPrompt = e;
    els.installBtn.classList.remove('hidden');
  });
  els.installBtn.addEventListener('click', async () => {
    if (!state.deferredInstallPrompt) return;
    state.deferredInstallPrompt.prompt();
    await state.deferredInstallPrompt.userChoice;
    state.deferredInstallPrompt = null;
    els.installBtn.classList.add('hidden');
  });

  // Docking & Auto-Hide controls
  document.querySelectorAll('.dock-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      els.topbarMenuDropdown.classList.add('hidden');
      state.dockMode = btn.dataset.dock;
      localStorage.setItem('memobam_dock_mode', state.dockMode);
      updateDockButtonsUI();
      if (state.dockMode !== 'normal' && !isStandalonePwaWindow()) {
        showToast('Per ancorare ai bordi Sx/Dx/Basso, apri MemoBam come App installata.');
      }
      applyDockGeometry(false);
    });
  });

  els.autoHideToggleBtn.addEventListener('click', () => {
    state.autoHide = !state.autoHide;
    localStorage.setItem('memobam_auto_hide', String(state.autoHide));
    updateDockButtonsUI();
    if (state.autoHide && state.dockMode === 'normal') {
      showToast('Seleziona ⬅ Sx, ➡ Dx o ⬇ Basso per usare la scomparsa automatica.');
    } else if (!state.autoHide) {
      expandFromAutoHide();
    }
  });

  document.addEventListener('mouseleave', () => scheduleAutoHideCollapse());
  window.addEventListener('blur', () => scheduleAutoHideCollapse());
  document.addEventListener('mouseenter', () => expandFromAutoHide());
  document.addEventListener('dragenter', () => expandFromAutoHide());
  els.collapsedEdgeStrip.addEventListener('mouseenter', () => expandFromAutoHide());
  els.collapsedEdgeStrip.addEventListener('click', () => expandFromAutoHide());
  els.collapsedEdgeStrip.addEventListener('dragenter', (e) => {
    e.preventDefault();
    expandFromAutoHide();
  });
}

// ===== DOCKING & AUTO-HIDE (Standalone PWA Window) =====

const DOCK_SIDE_WIDTH = 500;
const DOCK_BOTTOM_HEIGHT = 380;
const EDGE_PEEK_PX = 28;
let autoHideTimer = null;

function isStandalonePwaWindow() {
  return window.matchMedia?.('(display-mode: standalone)').matches || window.navigator.standalone === true;
}

function applyDockGeometry(collapsed = false) {
  const mode = state.dockMode;
  const s = window.screen;
  const availLeft = s.availLeft ?? 0;
  const availTop = s.availTop ?? 0;
  const availW = s.availWidth || window.innerWidth;
  const availH = s.availHeight || window.innerHeight;

  state.isCollapsedEdge = collapsed && mode !== 'normal' && state.autoHide;
  els.collapsedEdgeStrip.classList.toggle('hidden', !state.isCollapsedEdge);
  els.appShell.classList.toggle('hidden', state.isCollapsedEdge);

  els.collapsedEdgeStrip.classList.remove('edge-left', 'edge-right', 'edge-bottom', 'vertical');
  if (state.isCollapsedEdge) {
    els.collapsedEdgeStrip.classList.add(`edge-${mode}`);
    if (mode === 'left' || mode === 'right') {
      els.collapsedEdgeStrip.classList.add('vertical');
    }
    els.collapsedEdgeLabel.textContent = mode === 'left'
      ? 'MemoBam ▶'
      : (mode === 'right' ? '◀ MemoBam' : '▲ MemoBam');
  }

  if (!isStandalonePwaWindow()) return;

  try {
    if (mode === 'normal') {
      const w = Math.min(1180, availW);
      const h = Math.min(760, availH);
      window.resizeTo(w, h);
      window.moveTo(availLeft + Math.round((availW - w) / 2), availTop + Math.round((availH - h) / 2));
      return;
    }

    if (mode === 'left') {
      const w = Math.min(DOCK_SIDE_WIDTH, availW);
      if (!state.isCollapsedEdge) window.resizeTo(w, availH);
      const actualW = window.outerWidth || w;
      const targetX = state.isCollapsedEdge ? (availLeft - actualW + EDGE_PEEK_PX) : availLeft;
      window.moveTo(targetX, availTop);
    } else if (mode === 'right') {
      const w = Math.min(DOCK_SIDE_WIDTH, availW);
      if (!state.isCollapsedEdge) window.resizeTo(w, availH);
      const actualW = window.outerWidth || w;
      const targetX = state.isCollapsedEdge ? (availLeft + availW - EDGE_PEEK_PX) : (availLeft + availW - actualW);
      window.moveTo(targetX, availTop);
    } else if (mode === 'bottom') {
      const h = Math.min(DOCK_BOTTOM_HEIGHT, availH);
      if (!state.isCollapsedEdge) window.resizeTo(availW, h);
      const actualH = window.outerHeight || h;
      const targetY = state.isCollapsedEdge ? (availTop + availH - EDGE_PEEK_PX) : (availTop + availH - actualH);
      window.moveTo(availLeft, targetY);
    }
  } catch {
    // Ignore if browser restricts moveTo/resizeTo
  }
}

function scheduleAutoHideCollapse() {
  clearTimeout(autoHideTimer);
  if (!state.autoHide || state.dockMode === 'normal' || state.isCollapsedEdge) return;
  autoHideTimer = setTimeout(() => {
    applyDockGeometry(true);
  }, 600);
}

function expandFromAutoHide() {
  clearTimeout(autoHideTimer);
  if (state.isCollapsedEdge) {
    applyDockGeometry(false);
  }
}

function updateDockButtonsUI() {
  document.querySelectorAll('.dock-btn').forEach((b) => {
    b.classList.toggle('active', b.dataset.dock === state.dockMode);
  });
  els.autoHideToggleBtn.classList.toggle('active', state.autoHide);
}

// ===== BOOTSTRAP =====

async function bootstrap() {
  initTheme();
  bindEvents();
  updateDockButtonsUI();
  if (state.dockMode !== 'normal' && isStandalonePwaWindow()) {
    applyDockGeometry(false);
  }

  const params = new URLSearchParams(window.location.search);
  const tab = params.get('tab');
  switchSection(tab === 'archive' ? 'archive' : (tab === 'notes' ? 'notes' : 'diary'));

  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('./sw.js').catch(() => { });
  }

  try {
    await storage.init();
    await reloadData();
    await renderSettingsPanels();
  } catch (err) {
    console.error('MemoBam init error:', err);
    showToast(err?.message || 'Errore inizializzazione archivio locale');
  }
}

bootstrap();
