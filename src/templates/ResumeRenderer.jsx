import { useEffect, useRef } from 'react';
import { getCustomTemplates } from '../utils/adminService';
import MinimalistATS from './MinimalistATS';
import ModernExecutive from './ModernExecutive';
import TechDeveloper from './TechDeveloper';
import CreativeDesigner from './CreativeDesigner';
import CorporateSplit from './CorporateSplit';
import AcademicFresher from './AcademicFresher';
import PortraitSidebarPro from './PortraitSidebarPro';
import ExecutiveBannerPhoto from './ExecutiveBannerPhoto';
import MinimalistPhotoCard from './MinimalistPhotoCard';
import NordicTwoColumn from './NordicTwoColumn';
import CreativeDiagonalAccent from './CreativeDiagonalAccent';
import TimelineFlow from './TimelineFlow';
import SwissGridEditorial from './SwissGridEditorial';
import CompactMetricsMatrix from './CompactMetricsMatrix';
import ApexExecutiveGold from './ApexExecutiveGold';
import ObsidianStudioPhoto from './ObsidianStudioPhoto';
import FaangImpactPro from './FaangImpactPro';
import CSuitePrestige from './CSuitePrestige';
import StartupFounderPitch from './StartupFounderPitch';
import CreativePortfolioPhoto from './CreativePortfolioPhoto';
import ClassicHarvard from './ClassicHarvard';
import ModernSlateBand from './ModernSlateBand';
import RightSidebarClean from './RightSidebarClean';
import CompactTwoColumnATS from './CompactTwoColumnATS';
import AuroraGradientPro from './AuroraGradientPro';
import MonarchSerifGold from './MonarchSerifGold';
import CarbonTechGrid from './CarbonTechGrid';
import StudioPortraitSplit from './StudioPortraitSplit';
import NumberedIndexClean from './NumberedIndexClean';
import AzureTimelineSidebar from './AzureTimelineSidebar';
import MonogramBoxSplit from './MonogramBoxSplit';
import SageRightSidebar from './SageRightSidebar';
import RetroPlayfulCard from './RetroPlayfulCard';
import GraphGridEditorial from './GraphGridEditorial';
import BrutalistNoirBlocks from './BrutalistNoirBlocks';
import OrganicWavePortrait from './OrganicWavePortrait';
import SlateConsultantPro from './SlateConsultantPro';
import DarkBannerPills from './DarkBannerPills';
import {
  MinimalAtelier,
  StudioGridFresher,
  MonochromeSwiss,
  DraftingLine,
  TerracottaFrame,
} from './CreativeFreeTemplates';
import {
  BlueprintDarkHeader,
  BentoPortfolioCV,
  EditorialMagazineSpread,
  ElevationTimelinePhoto,
  ObsidianAmberStudio,
} from './CreativeProTemplates';
import {
  InfographicSplitWave,
  MetroTileGrid,
  VerticalRibbonLeft,
  DualToneSplitCanvas,
  CreativeBubblePill,
} from './NonAtsFreeTemplates';
import {
  MidnightNeonDark,
  IsometricCardStack,
  MagazineCoverFeature,
  InfographicCareerRoadmap,
  ObsidianAmberGlass,
} from './NonAtsProTemplates';

const TEMPLATE_MAP = {
  'minimalist-ats': MinimalistATS,
  'modern-executive': ModernExecutive,
  'tech-developer': TechDeveloper,
  'creative-designer': CreativeDesigner,
  'corporate-split': CorporateSplit,
  'academic-fresher': AcademicFresher,
  'portrait-sidebar-pro': PortraitSidebarPro,
  'executive-banner-photo': ExecutiveBannerPhoto,
  'minimalist-photo-card': MinimalistPhotoCard,
  'nordic-two-column': NordicTwoColumn,
  'creative-diagonal-accent': CreativeDiagonalAccent,
  'timeline-flow': TimelineFlow,
  'swiss-grid-editorial': SwissGridEditorial,
  'compact-metrics-matrix': CompactMetricsMatrix,
  'apex-executive-gold': ApexExecutiveGold,
  'obsidian-studio-photo': ObsidianStudioPhoto,
  'faang-impact-pro': FaangImpactPro,
  'c-suite-prestige': CSuitePrestige,
  'startup-founder-pitch': StartupFounderPitch,
  'creative-portfolio-photo': CreativePortfolioPhoto,
  'classic-harvard': ClassicHarvard,
  'modern-slate-band': ModernSlateBand,
  'right-sidebar-clean': RightSidebarClean,
  'compact-two-column-ats': CompactTwoColumnATS,
  'aurora-gradient-pro': AuroraGradientPro,
  'monarch-serif-gold': MonarchSerifGold,
  'carbon-tech-grid': CarbonTechGrid,
  'studio-portrait-split': StudioPortraitSplit,
  'numbered-index-clean': NumberedIndexClean,
  'azure-timeline-sidebar': AzureTimelineSidebar,
  'monogram-box-split': MonogramBoxSplit,
  'sage-right-sidebar': SageRightSidebar,
  'retro-playful-card': RetroPlayfulCard,
  'graph-grid-editorial': GraphGridEditorial,
  'brutalist-noir-blocks': BrutalistNoirBlocks,
  'organic-wave-portrait': OrganicWavePortrait,
  'slate-consultant-pro': SlateConsultantPro,
  'dark-banner-pills': DarkBannerPills,
  'minimal-atelier': MinimalAtelier,
  'studio-grid-fresher': StudioGridFresher,
  'monochrome-swiss': MonochromeSwiss,
  'drafting-line': DraftingLine,
  'terracotta-frame': TerracottaFrame,
  'blueprint-dark-header': BlueprintDarkHeader,
  'bento-portfolio-cv': BentoPortfolioCV,
  'editorial-magazine-spread': EditorialMagazineSpread,
  'elevation-timeline-photo': ElevationTimelinePhoto,
  'obsidian-amber-studio': ObsidianAmberStudio,
  'infographic-split-wave': InfographicSplitWave,
  'metro-tile-grid': MetroTileGrid,
  'vertical-ribbon-left': VerticalRibbonLeft,
  'dual-tone-split-canvas': DualToneSplitCanvas,
  'creative-bubble-pill': CreativeBubblePill,
  'midnight-neon-dark': MidnightNeonDark,
  'isometric-card-stack': IsometricCardStack,
  'magazine-cover-feature': MagazineCoverFeature,
  'infographic-career-roadmap': InfographicCareerRoadmap,
  'obsidian-amber-glass': ObsidianAmberGlass,
};

const SECTION_KEYWORDS = {
  experience: ['experience', 'practice', 'anthology', 'timeline'],
  projects: ['project', 'works', 'case studies', 'commissions', 'elevations'],
  education: ['education', 'academic'],
  certifications: ['certification', 'credentials', 'awards', 'licenses'],
};

const A4_HEIGHT_PX = 1122.5; // 297mm at 96dpi
const A4_WIDTH_PX = 793.7; // 210mm at 96dpi

export default function ResumeRenderer({
  templateId,
  resume,
  accentColor,
  fontFamily,
  spacing,
  pageMode = 'auto',
  manualBreakBefore = '',
  showPageFooter = false,
}) {
  const wrapperRef = useRef(null);
  const customTpl = !TEMPLATE_MAP[templateId]
    ? getCustomTemplates().find((t) => t.id === templateId)
    : null;
  const resolvedId = TEMPLATE_MAP[templateId]
    ? templateId
    : customTpl?.baseTemplateId || templateId;
  const Component = TEMPLATE_MAP[resolvedId] || ModernExecutive;
  const effectiveFont = customTpl?.fontFamily || fontFamily;

  // Apply manual page breaks and smart auto-pagination spacing so entries never slice across A4 boundaries
  useEffect(() => {
    const root = wrapperRef.current;
    if (!root) return;

    const sheetEl = root.querySelector('.a4-sheet');
    if (!sheetEl) return;

    // Reset previous pagination adjustments
    root.querySelectorAll('.manual-page-break, [data-auto-break-pad]').forEach((el) => {
      el.classList.remove('manual-page-break');
      el.removeAttribute('data-auto-break-pad');
      el.style.marginTop = '';
    });

    if (pageMode === 'fit1') return;

    const sheetRect = sheetEl.getBoundingClientRect();
    const currentScale = sheetRect.width > 0 ? sheetRect.width / A4_WIDTH_PX : 1;

    // 1. Apply manual page break if requested
    if (manualBreakBefore) {
      const keywords = SECTION_KEYWORDS[manualBreakBefore] || [manualBreakBefore];
      const headings = Array.from(root.querySelectorAll('h2, h3'));
      const targetHeading = headings.find((h) => {
        const txt = (h.textContent || '').toLowerCase();
        return keywords.some((kw) => txt.includes(kw));
      });

      if (targetHeading) {
        const sectionEl = targetHeading.closest('section') || targetHeading;
        sectionEl.classList.add('manual-page-break');
        const secRect = sectionEl.getBoundingClientRect();
        const offsetFromTop = (secRect.top - sheetRect.top) / currentScale;
        const pageIdx = Math.floor(offsetFromTop / A4_HEIGHT_PX);
        const nextPageTop = (pageIdx + 1) * A4_HEIGHT_PX + 36;
        if (offsetFromTop > pageIdx * A4_HEIGHT_PX + 20) {
          sectionEl.style.marginTop = `${Math.round(nextPageTop - offsetFromTop)}px`;
          sectionEl.setAttribute('data-auto-break-pad', '1');
        }
      }
    }

    // 2. Smart auto-pagination: push any entry/heading that crosses a 297mm page boundary cleanly to the next page
    const candidates = Array.from(
      sheetEl.querySelectorAll('h2, h3, section > div > div, .print-avoid-break')
    );

    const footerSafePad = showPageFooter ? 46 : 28;
    const topSafePad = 34;

    for (const el of candidates) {
      // Skip elements that are full-column wrappers
      if (el.classList.contains('grid') || el.classList.contains('flex')) continue;
      const freshSheetTop = sheetEl.getBoundingClientRect().top;
      const rect = el.getBoundingClientRect();
      const top = (rect.top - freshSheetTop) / currentScale;
      const height = rect.height / currentScale;
      const bottom = top + height;

      if (height <= 0 || height > A4_HEIGHT_PX * 0.75) continue;

      const startPage = Math.floor(top / A4_HEIGHT_PX);
      const pageBottomLimit = (startPage + 1) * A4_HEIGHT_PX - footerSafePad;

      if (bottom > pageBottomLimit && top < (startPage + 1) * A4_HEIGHT_PX) {
        const nextPageStart = (startPage + 1) * A4_HEIGHT_PX + topSafePad;
        const pushPx = Math.max(0, Math.round(nextPageStart - top));
        if (pushPx > 0 && pushPx < A4_HEIGHT_PX) {
          el.style.marginTop = `${pushPx}px`;
          el.setAttribute('data-auto-break-pad', '1');
        }
      }
    }
  }, [templateId, resume, spacing, fontFamily, pageMode, manualBreakBefore, showPageFooter]);

  if (customTpl?.customHtml) {
    return (
      <div
        ref={wrapperRef}
        className="a4-sheet bg-white text-neutral-900 w-[210mm] min-h-[297mm] p-8 overflow-hidden"
        dangerouslySetInnerHTML={{ __html: customTpl.customHtml }}
      />
    );
  }

  return (
    <div ref={wrapperRef} className={`relative ${pageMode === 'fit1' ? 'fit-one-page' : ''}`}>
      <Component
        resume={resume}
        accentColor={accentColor}
        fontFamily={effectiveFont}
        spacing={spacing}
      />
    </div>
  );
}
