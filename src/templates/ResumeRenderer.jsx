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
