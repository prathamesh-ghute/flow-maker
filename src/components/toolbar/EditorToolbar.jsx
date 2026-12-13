import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  BookmarkPlus,
  Check,
  ChevronDown,
  Download,
  FileCode2,
  FileJson,
  FileText,
  Image as ImageIcon,
  LayoutGrid,
  Loader2,
  Maximize2,
  Minimize2,
  Moon,
  MoreHorizontal,
  Redo2,
  Scan,
  Search,
  Settings,
  Sun,
  Undo2,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { useEditorStore } from '../../store/editorStore';
import { useSettingsStore } from '../../store/settingsStore';

export function EditorToolbar({
  onZoomIn,
  onZoomOut,
  onFitView,
  onAutoLayout,
  onExportPNG,
  onExportSVG,
  onExportPDF,
  onExportJSON,
  onSaveAsTemplate,
  onJumpToMatch,
  isFullscreen,
  onToggleFullscreen,
  exporting,
}) {
  const projectName = useEditorStore((s) => s.projectName);
  const setProjectMeta = useEditorStore((s) => s.setProjectMeta);
  const saveStatus = useEditorStore((s) => s.saveStatus);
  const saveError = useEditorStore((s) => s.saveError);
  const saveNow = useEditorStore((s) => s.saveNow);
  const undo = useEditorStore((s) => s.undo);
  const redo = useEditorStore((s) => s.redo);
  const canUndo = useEditorStore((s) => s.historyPast.length > 0);
  const canRedo = useEditorStore((s) => s.historyFuture.length > 0);
  const searchQuery = useEditorStore((s) => s.searchQuery);
  const setSearchQuery = useEditorStore((s) => s.setSearchQuery);

  const theme = useSettingsStore((s) => s.theme);
  const toggleTheme = useSettingsStore((s) => s.toggleTheme);
  const editorSettings = useSettingsStore((s) => s.editorSettings);
  const updateEditorSettings = useSettingsStore((s) => s.updateEditorSettings);

  const [layoutOpen, setLayoutOpen] = useState(false);
  const [exportOpen, setExportOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);

  const layoutRef = useRef(null);
  const exportRef = useRef(null);
  const moreRef = useRef(null);

  useEffect(() => {
    const close = (e) => {
      if (layoutRef.current && !layoutRef.current.contains(e.target))
        setLayoutOpen(false);
      if (exportRef.current && !exportRef.current.contains(e.target))
        setExportOpen(false);
      if (moreRef.current && !moreRef.current.contains(e.target))
        setMoreOpen(false);
    };
    document.addEventListener('mousedown', close);
    return () => document.removeEventListener('mousedown', close);
  }, []);

  return (
    <header className="min-h-13 shrink-0 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-3 py-1.5 flex flex-wrap items-center justify-between gap-2 z-50 relative">
      {/* Left: Back + Project Name + Save Status */}
      <div className="flex items-center gap-2 min-w-0">
        <Link
          to="/"
          title="Back to Dashboard"
          className="p-1.5 rounded-lg text-slate-500 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors shrink-0"
        >
          <ArrowLeft className="w-4 h-4" />
        </Link>

        <input
          type="text"
          value={projectName}
          onChange={(e) => setProjectMeta({ name: e.target.value })}
          aria-label="Project name"
          className="text-sm font-semibold bg-transparent border border-transparent hover:border-slate-200 dark:hover:border-slate-700 focus:border-blue-500 focus:bg-white dark:focus:bg-slate-950 rounded-md px-1.5 sm:px-2 py-1 text-slate-900 dark:text-slate-100 outline-none max-w-[105px] sm:max-w-[190px] md:max-w-[240px] truncate"
        />

        <button
          type="button"
          onClick={saveNow}
          title={saveError || 'Click to save now (Ctrl+S)'}
          className={`inline-flex items-center gap-1 px-1.5 md:px-2 py-0.5 rounded-full text-[11px] font-medium shrink-0 transition-colors ${
            saveStatus === 'error'
              ? 'bg-rose-50 text-rose-600 dark:bg-rose-950/50 dark:text-rose-400'
              : saveStatus === 'saving'
                ? 'bg-amber-50 text-amber-700 dark:bg-amber-950/50 dark:text-amber-300'
                : saveStatus === 'unsaved'
                  ? 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300'
                  : 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-400'
          }`}
        >
          {saveStatus === 'saving' ? (
            <>
              <Loader2 className="w-3 h-3 animate-spin" />
              <span>Saving</span>
            </>
          ) : saveStatus === 'error' ? (
            <>
              <AlertCircle className="w-3 h-3" />
              <span>Save Error</span>
            </>
          ) : saveStatus === 'unsaved' ? (
            <span>Unsaved</span>
          ) : (
            <>
              <Check className="w-3 h-3" />
              <span>Saved</span>
            </>
          )}
        </button>
      </div>

      {/* Center: History, Zoom, Search, Auto Layout */}
      <div className="flex flex-wrap items-center gap-1">
        <div className="flex items-center border-r border-slate-200 dark:border-slate-800 pr-1.5 mr-0.5 gap-0.5">
          <button
            type="button"
            onClick={undo}
            disabled={!canUndo}
            title="Undo (Ctrl+Z)"
            className="p-1.5 rounded-md text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-35 disabled:pointer-events-none"
          >
            <Undo2 className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={redo}
            disabled={!canRedo}
            title="Redo (Ctrl+Shift+Z)"
            className="p-1.5 rounded-md text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-35 disabled:pointer-events-none"
          >
            <Redo2 className="w-4 h-4" />
          </button>
        </div>

        <div className="flex items-center border-r border-slate-200 dark:border-slate-800 pr-1.5 mr-0.5 gap-0.5">
          <button
            type="button"
            onClick={onZoomOut}
            title="Zoom Out"
            className="p-1.5 rounded-md text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <ZoomOut className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={onZoomIn}
            title="Zoom In"
            className="p-1.5 rounded-md text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <ZoomIn className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={onFitView}
            title="Fit View"
            className="p-1.5 rounded-md text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <Scan className="w-4 h-4" />
          </button>
        </div>

        {/* Auto Layout Dropdown */}
        <div ref={layoutRef} className="relative">
          <button
            type="button"
            onClick={() => setLayoutOpen((v) => !v)}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
          >
            <LayoutGrid className="w-3.5 h-3.5" />
            <span>Auto Layout</span>
            <ChevronDown className="w-3 h-3 opacity-60" />
          </button>

          {layoutOpen && (
            <div className="absolute left-0 mt-1.5 w-44 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 shadow-lg py-1 z-50">
              {[
                { dir: 'TB', label: 'Top to Bottom' },
                { dir: 'BT', label: 'Bottom to Top' },
                { dir: 'LR', label: 'Left to Right' },
                { dir: 'RL', label: 'Right to Left' },
              ].map((opt) => (
                <button
                  key={opt.dir}
                  type="button"
                  onClick={() => {
                    setLayoutOpen(false);
                    onAutoLayout(opt.dir);
                  }}
                  className="w-full text-left px-3 py-1.5 text-xs text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
                >
                  {opt.label}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Find page on canvas */}
        <div className="flex items-center relative ml-1">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') onJumpToMatch?.();
            }}
            placeholder="Find page..."
            className="w-28 sm:w-36 pl-7 pr-6 py-1 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/30"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              className="absolute right-1.5 text-slate-400 hover:text-slate-600"
            >
              <X className="w-3 h-3" />
            </button>
          )}
        </div>
      </div>

      {/* Right: Export & More Settings */}
      <div className="flex items-center gap-1.5">
        <div ref={exportRef} className="relative">
          <button
            type="button"
            disabled={exporting}
            onClick={() => setExportOpen((v) => !v)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white transition-colors"
          >
            {exporting ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Download className="w-3.5 h-3.5" />
            )}
            <span>Export</span>
            <ChevronDown className="w-3 h-3 opacity-80" />
          </button>

          {exportOpen && (
            <div className="absolute right-0 mt-1.5 w-48 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 shadow-lg py-1 z-50">
              <button
                type="button"
                onClick={() => {
                  setExportOpen(false);
                  onExportPNG();
                }}
                className="w-full flex items-center gap-2 px-3 py-1.5 text-xs text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
              >
                <ImageIcon className="w-3.5 h-3.5 text-blue-600" />
                Export as PNG
              </button>
              <button
                type="button"
                onClick={() => {
                  setExportOpen(false);
                  onExportSVG();
                }}
                className="w-full flex items-center gap-2 px-3 py-1.5 text-xs text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
              >
                <FileCode2 className="w-3.5 h-3.5 text-emerald-600" />
                Export as SVG
              </button>
              <button
                type="button"
                onClick={() => {
                  setExportOpen(false);
                  onExportPDF();
                }}
                className="w-full flex items-center gap-2 px-3 py-1.5 text-xs text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
              >
                <FileText className="w-3.5 h-3.5 text-rose-600" />
                Export as PDF
              </button>
              <div className="my-1 border-t border-slate-100 dark:border-slate-800" />
              <button
                type="button"
                onClick={() => {
                  setExportOpen(false);
                  onExportJSON();
                }}
                className="w-full flex items-center gap-2 px-3 py-1.5 text-xs text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
              >
                <FileJson className="w-3.5 h-3.5 text-amber-600" />
                Export Project JSON
              </button>
              <button
                type="button"
                onClick={() => {
                  setExportOpen(false);
                  onSaveAsTemplate();
                }}
                className="w-full flex items-center gap-2 px-3 py-1.5 text-xs text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
              >
                <BookmarkPlus className="w-3.5 h-3.5 text-violet-600" />
                Save as Template
              </button>
            </div>
          )}
        </div>

        <div ref={moreRef} className="relative">
          <button
            type="button"
            onClick={() => setMoreOpen((v) => !v)}
            title="More settings"
            className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <MoreHorizontal className="w-4 h-4" />
          </button>

          {moreOpen && (
            <div className="absolute right-0 mt-1.5 w-56 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 shadow-lg py-1.5 z-50">
              {/* Mobile Search */}
              <div className="xl:hidden px-2.5 pb-1.5 mb-1 border-b border-slate-100 dark:border-slate-800">
                <div className="relative">
                  <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        setMoreOpen(false);
                        onJumpToMatch?.();
                      }
                    }}
                    placeholder="Find page..."
                    className="w-full pl-7 pr-6 py-1 text-xs rounded-md border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 outline-none"
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => setSearchQuery('')}
                      className="absolute right-1.5 top-1/2 -translate-y-1/2 text-slate-400"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  )}
                </div>
              </div>

              {/* Mobile Zoom Controls */}
              <div className="sm:hidden flex items-center justify-around px-2 pb-1.5 mb-1 border-b border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={onZoomOut}
                  className="p-1.5 rounded-md text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                  title="Zoom Out"
                >
                  <ZoomOut className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={onZoomIn}
                  className="p-1.5 rounded-md text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                  title="Zoom In"
                >
                  <ZoomIn className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMoreOpen(false);
                    onFitView();
                  }}
                  className="p-1.5 rounded-md text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                  title="Fit View"
                >
                  <Scan className="w-4 h-4" />
                </button>
              </div>
              {[
                {
                  label: 'Show Grid',
                  enabled: Boolean(editorSettings.showGrid),
                  onToggle: () =>
                    updateEditorSettings({ showGrid: !editorSettings.showGrid }),
                },
                {
                  label: 'Show MiniMap',
                  enabled: Boolean(editorSettings.showMiniMap),
                  onToggle: () =>
                    updateEditorSettings({
                      showMiniMap: !editorSettings.showMiniMap,
                    }),
                },
                {
                  label: 'Snap to Grid',
                  enabled: Boolean(editorSettings.snapToGrid),
                  onToggle: () =>
                    updateEditorSettings({
                      snapToGrid: !editorSettings.snapToGrid,
                    }),
                },
              ].map((item) => (
                <button
                  key={item.label}
                  type="button"
                  onClick={item.onToggle}
                  className="w-full flex items-center justify-between px-3 py-1.5 text-xs text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
                >
                  <span>{item.label}</span>
                  <span
                    className={`relative inline-flex h-4 w-7 shrink-0 items-center rounded-full transition-colors ${
                      item.enabled
                        ? 'bg-blue-600'
                        : 'bg-slate-200 dark:bg-slate-700'
                    }`}
                  >
                    <span
                      className={`inline-block h-3 w-3 transform rounded-full bg-white shadow-xs transition-transform ${
                        item.enabled ? 'translate-x-3.5' : 'translate-x-0.5'
                      }`}
                    />
                  </span>
                </button>
              ))}
              <div className="my-1 border-t border-slate-100 dark:border-slate-800" />
              <button
                type="button"
                onClick={toggleTheme}
                className="w-full flex items-center gap-2 px-3 py-1.5 text-xs text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
              >
                {theme === 'dark' ? (
                  <>
                    <Sun className="w-3.5 h-3.5" /> Light Mode
                  </>
                ) : (
                  <>
                    <Moon className="w-3.5 h-3.5" /> Dark Mode
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={() => {
                  setMoreOpen(false);
                  onToggleFullscreen();
                }}
                className="w-full flex items-center gap-2 px-3 py-1.5 text-xs text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
              >
                {isFullscreen ? (
                  <>
                    <Minimize2 className="w-3.5 h-3.5" /> Exit Fullscreen
                  </>
                ) : (
                  <>
                    <Maximize2 className="w-3.5 h-3.5" /> Fullscreen
                  </>
                )}
              </button>
              <Link
                to="/settings"
                className="w-full flex items-center gap-2 px-3 py-1.5 text-xs text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
              >
                <Settings className="w-3.5 h-3.5" />
                App Settings
              </Link>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
