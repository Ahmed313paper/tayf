import { useCallback, useEffect, useRef, useState } from 'react';
import { DownloadCenterModal, usePWAInstallPrompt } from './components/DownloadCenterModal';
import { DrawingsManagerPage } from './components/DrawingsManagerPage';
import { FontsManagerPage } from './components/FontsManagerPage';
import { HomeShell } from './components/home/HomeShell';
import { NewDesignCapsuleModal } from './components/home/NewDesignCapsuleModal';
import {
  CropStudioConfirmResult,
  CropStudioInput,
  ImageCropStudioModal,
} from './components/ImageCropStudioModal';
import { LaunchSplash } from './components/LaunchSplash';
import { PalettesManagerPage } from './components/PalettesManagerPage';
import { StickersManagerPage } from './components/StickersManagerPage';
import { ExportModal } from './components/studio/ExportModal';
import { StudioWorkspace } from './components/studio/StudioWorkspace';
import { useAndroidBackGuard, useBackDismiss } from './hooks/useAndroidBackGuard';
import {
  deletePalette,
  deleteProject,
  getSettings,
  listPalettes,
  listProjects,
  savePalette,
  saveProject,
  saveSettings,
  seedInitialWorkspaceIfEmpty,
} from './db/tayfDb';
import { generateProjectThumbnail } from './engine/renderEngine';
import {
  AppSettings,
  CustomFontRecord,
  HomeTab,
  Language,
  Layer,
  LibraryAssetRecord,
  SavedPaletteRecord,
  TayfProject,
  ThemeMode,
} from './types/tayf';
import {
  BUILTIN_DRAWINGS,
  BUILTIN_STICKERS,
  buildLayerFromLibraryAsset,
  deleteStoredCustomDrawing,
  deleteStoredCustomSticker,
  listStoredCustomDrawings,
  listStoredCustomStickers,
} from './utils/assetStorage';
import {
  deleteStoredCustomFont,
  listStoredCustomFonts,
  registerAllStoredFontFaces,
} from './utils/fontStorage';
import { t } from './utils/i18n';
import { buildImageSizedProject } from './utils/projectFactory';
import { parseTayfProject, serializeTayfProject } from './utils/projectSerializer';

export default function App() {
  const [showSplash, setShowSplash] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    const params = new URLSearchParams(window.location.search);
    if (params.get('autostart') === '1') return false;
    try {
      if (sessionStorage.getItem('tayf_splash_shown') === '1') return false;
      sessionStorage.setItem('tayf_splash_shown', '1');
      return true;
    } catch {
      return false;
    }
  });

  const [settings, setSettings] = useState<AppSettings>({
    id: 'preferences',
    language: 'ar',
    theme: 'dark',
    showGrid: false,
    snapEnabled: true,
    palmRejection: true,
    defaultFontFamily: 'IBM Plex Sans Arabic',
    defaultExportScale: 2,
    defaultExportFormat: 'png',
  });

  const [activeTab, setActiveTab] = useState<HomeTab>('projects');
  const [projects, setProjects] = useState<TayfProject[]>([]);
  const [fonts, setFonts] = useState<CustomFontRecord[]>([]);
  const [palettes, setPalettes] = useState<SavedPaletteRecord[]>([]);
  const [customDrawings, setCustomDrawings] = useState<LibraryAssetRecord[]>([]);
  const [customStickers, setCustomStickers] = useState<LibraryAssetRecord[]>([]);
  const [activeProject, setActiveProject] = useState<TayfProject | null>(null);
  const [exportModalProject, setExportModalProject] = useState<TayfProject | null>(null);
  const [downloadCenterOpen, setDownloadCenterOpen] = useState(false);
  const [fontsManagerOpen, setFontsManagerOpen] = useState(false);
  const [drawingsManagerOpen, setDrawingsManagerOpen] = useState(false);
  const [stickersManagerOpen, setStickersManagerOpen] = useState(false);
  const [palettesManagerOpen, setPalettesManagerOpen] = useState(false);
  const [newDesignCapsuleOpen, setNewDesignCapsuleOpen] = useState(false);
  const [homeCropInput, setHomeCropInput] = useState<CropStudioInput | null>(null);
  const [deletedUndoStack, setDeletedUndoStack] = useState<TayfProject[] | null>(null);
  const studioExitRef = useRef<(() => void) | null>(null);
  const studioInsertLayerRef = useRef<((layer: Layer) => void) | null>(null);

  useBackDismiss(fontsManagerOpen, () => setFontsManagerOpen(false), 96, 'fonts-manager');
  useBackDismiss(drawingsManagerOpen, () => setDrawingsManagerOpen(false), 96, 'drawings-manager');
  useBackDismiss(stickersManagerOpen, () => setStickersManagerOpen(false), 96, 'stickers-manager');
  useBackDismiss(palettesManagerOpen, () => setPalettesManagerOpen(false), 96, 'palettes-manager');
  useBackDismiss(downloadCenterOpen, () => setDownloadCenterOpen(false), 95, 'download-center');
  useBackDismiss(!!exportModalProject, () => setExportModalProject(null), 90, 'home-export');

  const { showExitToast } = useAndroidBackGuard({
    isInCanvas: !!activeProject,
    onExitCanvas: () => {
      if (studioExitRef.current) {
        studioExitRef.current();
      } else {
        setActiveProject(null);
      }
    },
  });

  const { canPromptPWA, isStandalone, triggerInstall } = usePWAInstallPrompt();

  // Migrate any legacy 'oled'/'studio' cached theme string in localStorage
  useEffect(() => {
    try {
      const legacy = localStorage.getItem('tayf_theme');
      if (legacy === 'oled' || legacy === 'studio') {
        localStorage.setItem('tayf_theme', 'dark');
      }
    } catch {
      // ignore
    }
  }, []);

  // Dynamically sync <meta name="theme-color">, color-scheme, root background, dark/light class, and RTL/LTR
  useEffect(() => {
    const html = document.documentElement;
    html.lang = settings.language;
    html.dir = settings.language === 'ar' ? 'rtl' : 'ltr';
    html.classList.remove('dark', 'theme-oled', 'theme-studio');

    const isDark = settings.theme !== 'light';
    const themeColor = isDark ? '#000000' : '#F5F5F7';
    if (isDark) {
      html.classList.add('dark');
      html.style.colorScheme = 'dark';
    } else {
      html.style.colorScheme = 'light';
    }

    document.body.style.backgroundColor = themeColor;
    let meta = document.querySelector('meta[name="theme-color"]');
    if (!meta) {
      meta = document.createElement('meta');
      meta.setAttribute('name', 'theme-color');
      document.head.appendChild(meta);
    }
    meta.setAttribute('content', themeColor);

    if (isStandalone) {
      html.dataset.standalone = 'true';
    } else {
      delete html.dataset.standalone;
    }
  }, [isStandalone, settings.language, settings.theme]);

  const loadWorkspaceData = useCallback(async () => {
    await seedInitialWorkspaceIfEmpty();
    const [
      loadedSettings,
      loadedProjects,
      loadedFonts,
      loadedPalettes,
      loadedDrawings,
      loadedStickers,
    ] = await Promise.all([
      getSettings(),
      listProjects(),
      listStoredCustomFonts(),
      listPalettes(),
      listStoredCustomDrawings(),
      listStoredCustomStickers(),
    ]);

    setSettings(loadedSettings);
    setPalettes(loadedPalettes);
    setCustomDrawings(loadedDrawings);
    setCustomStickers(loadedStickers);

    await registerAllStoredFontFaces(loadedFonts);
    setFonts(loadedFonts);

    // Ensure starter projects have live rendered thumbnails
    const hydratedProjects: TayfProject[] = [];
    for (const p of loadedProjects) {
      if (!p.thumbnailDataUrl) {
        try {
          const thumb = await generateProjectThumbnail(p);
          const withThumb = { ...p, thumbnailDataUrl: thumb };
          await saveProject(withThumb);
          hydratedProjects.push(withThumb);
        } catch {
          hydratedProjects.push(p);
        }
      } else {
        hydratedProjects.push(p);
      }
    }
    setProjects(hydratedProjects);
  }, []);

  useEffect(() => {
    loadWorkspaceData();
  }, [loadWorkspaceData]);

  const updateAppSettings = async (patch: Partial<AppSettings>) => {
    const next = { ...settings, ...patch };
    setSettings(next);
    await saveSettings(next);
  };

  const handleCreateProject = async (opts?: {
    name?: string;
    width?: number;
    height?: number;
    slideCount?: number;
    unit?: 'px' | 'cm';
  }) => {
    const now = Date.now();
    const newProj: TayfProject = {
      id: `proj_${now}`,
      name:
        opts?.name ||
        (settings.language === 'ar'
          ? `تصميم جديد ${projects.length + 1}`
          : `New Design ${projects.length + 1}`),
      createdAt: now,
      updatedAt: now,
      width: opts?.width ?? 1080,
      height: opts?.height ?? 1080,
      slideCount: opts?.slideCount ?? 1,
      activeSlideIndex: 0,
      unit: opts?.unit ?? 'px',
      background: { type: 'solid', color: '#101014' },
      layers: [],
    };
    await saveProject(newProj);
    setProjects((prev) => [newProj, ...prev]);
    setActiveProject(newProj);
  };

  const handleDuplicateProject = async (proj: TayfProject) => {
    const now = Date.now();
    const copy: TayfProject = {
      ...JSON.parse(JSON.stringify(proj)),
      id: `proj_${now}`,
      name: `${proj.name} (${settings.language === 'ar' ? 'نسخة' : 'Copy'})`,
      createdAt: now,
      updatedAt: now,
    };
    await saveProject(copy);
    setProjects((prev) => [copy, ...prev]);
  };

  const handleRenameProject = async (id: string, newName: string) => {
    const target = projects.find((p) => p.id === id);
    if (!target) return;
    const updated = { ...target, name: newName, updatedAt: Date.now() };
    await saveProject(updated);
    setProjects((prev) => prev.map((p) => (p.id === id ? updated : p)));
  };

  const handleDeleteProjects = async (ids: string[]) => {
    const idSet = new Set(ids);
    const removed = projects.filter((p) => idSet.has(p.id));
    for (const id of ids) {
      await deleteProject(id);
    }
    setProjects((prev) => prev.filter((p) => !idSet.has(p.id)));
    setDeletedUndoStack(removed);
    window.setTimeout(() => {
      setDeletedUndoStack((curr) => (curr === removed ? null : curr));
    }, 5000);
  };

  const handleUndoDelete = async () => {
    if (!deletedUndoStack) return;
    for (const proj of deletedUndoStack) {
      await saveProject(proj);
    }
    setProjects((prev) => [...deletedUndoStack, ...prev].sort((a, b) => b.updatedAt - a.updatedAt));
    setDeletedUndoStack(null);
  };

  const handleInsertLibraryAsset = async (item: LibraryAssetRecord) => {
    const now = Date.now();
    if (activeProject && studioInsertLayerRef.current) {
      const layer = buildLayerFromLibraryAsset(item, activeProject, now);
      studioInsertLayerRef.current(layer);
      setDrawingsManagerOpen(false);
      setStickersManagerOpen(false);
      return;
    }

    const target = activeProject ?? projects[0] ?? null;
    if (target) {
      const layer = buildLayerFromLibraryAsset(item, target, now);
      const updated: TayfProject = {
        ...target,
        updatedAt: now,
        layers: [...target.layers, layer],
      };
      await saveProject(updated);
      setProjects((prev) =>
        prev.map((p) => (p.id === updated.id ? updated : p)).sort((a, b) => b.updatedAt - a.updatedAt),
      );
      setDrawingsManagerOpen(false);
      setStickersManagerOpen(false);
      setActiveProject(updated);
      return;
    }

    const blankDims = { width: 1080, height: 1080, activeSlideIndex: 0 };
    const layer = buildLayerFromLibraryAsset(item, blankDims, now);
    const newProj: TayfProject = {
      id: `proj_${now}`,
      name: item.name,
      createdAt: now,
      updatedAt: now,
      width: 1080,
      height: 1080,
      slideCount: 1,
      activeSlideIndex: 0,
      unit: 'px',
      background: { type: 'solid', color: '#101014' },
      layers: [layer],
    };
    await saveProject(newProj);
    setProjects((prev) => [newProj, ...prev]);
    setDrawingsManagerOpen(false);
    setStickersManagerOpen(false);
    setActiveProject(newProj);
  };

  const handleCapsuleImageFile = (file: File) => {
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = reader.result as string;
      const img = new Image();
      img.onload = () => {
        setNewDesignCapsuleOpen(false);
        setHomeCropInput({
          mode: 'background',
          fileName: file.name,
          mimeType: file.type || 'image/png',
          dataUrl,
          naturalWidth: img.naturalWidth || 1080,
          naturalHeight: img.naturalHeight || 1080,
        });
      };
      img.onerror = () => {
        setNewDesignCapsuleOpen(false);
      };
      img.src = dataUrl;
    };
    reader.readAsDataURL(file);
  };

  const handleHomeCropConfirm = async (result: CropStudioConfirmResult) => {
    setHomeCropInput(null);
    const newProj = buildImageSizedProject({
      dataUrl: result.dataUrl,
      width: result.width,
      height: result.height,
      lang: settings.language,
      existingCount: projects.length,
    });
    await saveProject(newProj);
    setProjects((prev) => [newProj, ...prev]);
    setActiveProject(newProj);
  };

  const handleExportBackup = () => {
    const target = projects[0];
    if (!target) return;
    const json = serializeTayfProject(target);
    const blob = new Blob([json], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${target.name || 'tayf_backup'}.tayf.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleImportBackup = async (file: File) => {
    try {
      const text = await file.text();
      const imported = parseTayfProject(text);
      await saveProject(imported);
      setProjects((prev) => [imported, ...prev]);
      setActiveTab('projects');
    } catch {
      // ignore invalid file silently
    }
  };

  return (
    <>
      {showSplash && (
        <LaunchSplash lang={settings.language} onFinish={() => setShowSplash(false)} />
      )}

      {activeProject ? (
        <StudioWorkspace
          project={activeProject}
          lang={settings.language}
          customFonts={fonts}
          palettes={palettes}
          showGrid={settings.showGrid}
          snapEnabled={settings.snapEnabled}
          palmRejection={settings.palmRejection}
          onToggleGridSnap={() =>
            updateAppSettings({
              showGrid: !settings.showGrid,
              snapEnabled: !settings.showGrid ? true : settings.snapEnabled,
            })
          }
          onToggleSnap={() => updateAppSettings({ snapEnabled: !settings.snapEnabled })}
          onTogglePalmRejection={() => updateAppSettings({ palmRejection: !settings.palmRejection })}
          onAutoEngagePalmRejection={() => {
            if (!settings.palmRejection) updateAppSettings({ palmRejection: true });
          }}
          onSaveProject={async (proj) => {
            await saveProject(proj);
            setProjects((prev) => prev.map((p) => (p.id === proj.id ? proj : p)));
          }}
          onSavePalette={async (pal) => {
            await savePalette(pal);
            setPalettes((prev) => [pal, ...prev]);
          }}
          onOpenFontsManager={() => setFontsManagerOpen(true)}
          onRegisterBackExit={(fn) => {
            studioExitRef.current = fn;
          }}
          onRegisterInsertLayer={(fn) => {
            studioInsertLayerRef.current = fn;
          }}
          onExitStudio={async (latest) => {
            await saveProject(latest);
            setProjects((prev) =>
              prev.map((p) => (p.id === latest.id ? latest : p)).sort((a, b) => b.updatedAt - a.updatedAt),
            );
            setActiveProject(null);
          }}
        />
      ) : (
        <HomeShell
          activeTab={activeTab}
          onChangeTab={setActiveTab}
          lang={settings.language}
          theme={settings.theme}
          isStandalone={isStandalone}
          projects={projects}
          fonts={fonts}
          palettes={palettes}
          drawingsCount={BUILTIN_DRAWINGS.length + customDrawings.length}
          stickersCount={BUILTIN_STICKERS.length + customStickers.length}
          onRefreshSync={loadWorkspaceData}
          onOpenDownloadCenter={() => setDownloadCenterOpen(true)}
          onOpenProject={(proj) => setActiveProject(proj)}
          onCreateProject={handleCreateProject}
          onOpenNewDesignCapsule={() => setNewDesignCapsuleOpen(true)}
          onDuplicateProject={handleDuplicateProject}
          onRenameProject={handleRenameProject}
          onDeleteProjects={handleDeleteProjects}
          onExportProjectFile={(proj) => setExportModalProject(proj)}
          onOpenFontsManager={() => setFontsManagerOpen(true)}
          onOpenDrawingsManager={() => setDrawingsManagerOpen(true)}
          onOpenStickersManager={() => setStickersManagerOpen(true)}
          onOpenPalettesManager={() => setPalettesManagerOpen(true)}
          onChangeLanguage={(language: Language) => updateAppSettings({ language })}
          onChangeTheme={(theme: ThemeMode) => updateAppSettings({ theme })}
          defaultExportScale={settings.defaultExportScale}
          defaultExportFormat={settings.defaultExportFormat}
          showGrid={settings.showGrid}
          snapEnabled={settings.snapEnabled}
          palmRejection={settings.palmRejection}
          onChangeExportScale={(defaultExportScale) => updateAppSettings({ defaultExportScale })}
          onChangeExportFormat={(defaultExportFormat) => updateAppSettings({ defaultExportFormat })}
          onToggleShowGrid={() => updateAppSettings({ showGrid: !settings.showGrid })}
          onToggleSnap={() => updateAppSettings({ snapEnabled: !settings.snapEnabled })}
          onTogglePalmRejection={() => updateAppSettings({ palmRejection: !settings.palmRejection })}
          onExportBackup={handleExportBackup}
          onImportBackup={handleImportBackup}
        />
      )}

      {/* Undo Delete Toast */}
      {deletedUndoStack && (
        <div
          role="status"
          className="fixed bottom-20 start-1/2 -translate-x-1/2 z-50 rounded-2xl bg-[#09090B] text-white border border-white/15 px-4 py-2.5 shadow-2xl flex items-center gap-3 text-xs font-bold"
        >
          <span>{t(settings.language, 'deletedUndo')}</span>
          <button
            type="button"
            onClick={handleUndoDelete}
            className="px-3 py-1 rounded-xl bg-[#FFB800] text-[#09090B] font-extrabold"
          >
            {t(settings.language, 'undo')}
          </button>
        </div>
      )}

      <DownloadCenterModal
        open={downloadCenterOpen}
        onClose={() => setDownloadCenterOpen(false)}
        lang={settings.language}
        canPromptPWA={canPromptPWA}
        isStandalone={isStandalone}
        onInstallPWA={triggerInstall}
      />

      {exportModalProject && (
        <ExportModal
          open={!!exportModalProject}
          onClose={() => setExportModalProject(null)}
          lang={settings.language}
          project={exportModalProject}
        />
      )}

      <FontsManagerPage
        open={fontsManagerOpen}
        onClose={() => setFontsManagerOpen(false)}
        lang={settings.language}
        customFonts={fonts}
        onFontsAdded={(added) => {
          setFonts((prev) => [...added, ...prev]);
        }}
        onDeleteFont={async (id) => {
          await deleteStoredCustomFont(id);
          setFonts((prev) => prev.filter((f) => f.id !== id));
        }}
      />

      <DrawingsManagerPage
        open={drawingsManagerOpen}
        onClose={() => setDrawingsManagerOpen(false)}
        lang={settings.language}
        customDrawings={customDrawings}
        onDrawingsAdded={(added) => {
          setCustomDrawings((prev) => [...added, ...prev]);
        }}
        onDeleteDrawing={async (id) => {
          await deleteStoredCustomDrawing(id);
          setCustomDrawings((prev) => prev.filter((d) => d.id !== id));
        }}
        onInsertDrawing={handleInsertLibraryAsset}
      />

      <StickersManagerPage
        open={stickersManagerOpen}
        onClose={() => setStickersManagerOpen(false)}
        lang={settings.language}
        customStickers={customStickers}
        onStickersAdded={(added) => {
          setCustomStickers((prev) => [...added, ...prev]);
        }}
        onDeleteSticker={async (id) => {
          await deleteStoredCustomSticker(id);
          setCustomStickers((prev) => prev.filter((s) => s.id !== id));
        }}
        onInsertSticker={handleInsertLibraryAsset}
      />

      <PalettesManagerPage
        open={palettesManagerOpen}
        onClose={() => setPalettesManagerOpen(false)}
        lang={settings.language}
        palettes={palettes}
        onAddPalette={async (pal) => {
          await savePalette(pal);
          setPalettes((prev) => [pal, ...prev]);
        }}
        onDeletePalette={async (id) => {
          await deletePalette(id);
          setPalettes((prev) => prev.filter((p) => p.id !== id));
        }}
      />

      <NewDesignCapsuleModal
        open={newDesignCapsuleOpen}
        lang={settings.language}
        onClose={() => setNewDesignCapsuleOpen(false)}
        onSelectBlank={() => handleCreateProject()}
        onSelectImageFile={handleCapsuleImageFile}
      />

      <ImageCropStudioModal
        input={homeCropInput}
        lang={settings.language}
        onCancel={() => setHomeCropInput(null)}
        onConfirm={handleHomeCropConfirm}
      />

      {showExitToast && (
        <div
          role="status"
          aria-live="polite"
          data-testid="android-exit-toast"
          className="fixed bottom-[calc(8.75rem+env(safe-area-inset-bottom,0px))] md:bottom-8 left-1/2 -translate-x-1/2 z-[150] rounded-full bg-[#09090B]/95 text-white border border-white/15 px-5 py-2.5 shadow-2xl text-xs font-bold whitespace-nowrap pointer-events-none tayf-pop-enter"
        >
          {settings.language === 'ar'
            ? 'اسحب للخلف مرة أخرى للخروج'
            : 'Swipe back again to exit'}
        </div>
      )}
    </>
  );
}
