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

export default function ResumeRenderer({ templateId, resume, accentColor, fontFamily, spacing }) {
  const Component = TEMPLATE_MAP[templateId] || ModernExecutive;
  return (
    <Component
      resume={resume}
      accentColor={accentColor}
      fontFamily={fontFamily}
      spacing={spacing}
    />
  );
}
