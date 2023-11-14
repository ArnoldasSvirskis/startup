import { useState, useEffect } from 'react';
import { cn } from '@/lib/utils';

export interface NavigationSection {
  id: string;
  label: string;
}

export const sections: NavigationSection[] = [
  { id: 'summary', label: 'Summary' },
  { id: 'portfolio', label: 'Portfolio Chart' },
  { id: 'per-m2', label: 'Per M²' },
  { id: 'per-dd', label: 'Per DD' },
  { id: 'heatmap', label: 'Heatmap' },
  { id: 'deltas', label: 'Deltas' },
];

interface SectionNavigationProps {
  onActiveSectionChange?: (sectionId: string) => void;
}

export function SectionNavigation({ onActiveSectionChange }: SectionNavigationProps) {
  const [activeSection, setActiveSection] = useState<string>('summary');

  const getHeaderHeight = () => {
    const header = document.getElementById('app-sticky-header');
    return header ? header.offsetHeight : 80;
  };

  useEffect(() => {
    const handleScroll = () => {
      const threshold = getHeaderHeight() + 10;
      const sectionElements = sections.map(section => ({
        id: section.id,
        element: document.getElementById(section.id),
      }));

      const currentSection = sectionElements.find(({ element }) => {
        if (!element) return false;
        const rect = element.getBoundingClientRect();
        return rect.top <= threshold && rect.bottom >= threshold;
      });

      if (currentSection) {
        setActiveSection(currentSection.id);
        onActiveSectionChange?.(currentSection.id);
      }
    };

    handleScroll(); // Initial call
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, [onActiveSectionChange]);

  const scrollToSection = (sectionId: string) => {
    const element = document.getElementById(sectionId);
    if (element) {
      const offset = getHeaderHeight();
      const elementPosition = element.getBoundingClientRect().top + window.pageYOffset;
      window.scrollTo({
        top: elementPosition - offset,
        behavior: 'smooth',
      });
    }
  };

  return (
    <nav className="flex items-center gap-1 overflow-x-auto scrollbar-hide">
      {sections.map((section) => (
        <button
          key={section.id}
          onClick={() => scrollToSection(section.id)}
          className={cn(
            "px-4 py-2 rounded-lg text-sm font-medium font-inter whitespace-nowrap transition-colors",
            activeSection === section.id
              ? "bg-primary text-primary-foreground"
              : "text-muted-foreground hover:text-foreground hover:bg-muted"
          )}
        >
          {section.label}
        </button>
      ))}
    </nav>
  );
}
