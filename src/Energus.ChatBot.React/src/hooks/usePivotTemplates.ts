import { useState, useEffect } from 'react';
import { DEFAULT_CONFIGS } from '@/config/pivot-fields';

interface TemplateConfig {
  id: string;
  name: string;
  selectedFields: string[];
}

const STORAGE_KEY = 'pivot-templates';
const CURRENT_TEMPLATE_KEY = 'pivot-current-template';

export function usePivotTemplates() {
  // Load templates from localStorage or use defaults
  const [templates, setTemplates] = useState<Record<string, TemplateConfig>>(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        return JSON.parse(stored);
      }
    } catch (error) {
      console.error('Failed to load templates from localStorage:', error);
    }
    return DEFAULT_CONFIGS;
  });

  // Load current template ID from localStorage
  const [currentTemplateId, setCurrentTemplateId] = useState<string | null>(() => {
    try {
      const stored = localStorage.getItem(CURRENT_TEMPLATE_KEY);
      return stored || 'summary'; // Default to 'summary' if nothing stored
    } catch (error) {
      console.error('Failed to load current template from localStorage:', error);
      return 'summary';
    }
  });

  // Save templates to localStorage whenever they change
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(templates));
    } catch (error) {
      console.error('Failed to save templates to localStorage:', error);
    }
  }, [templates]);

  // Save current template ID to localStorage whenever it changes
  useEffect(() => {
    if (currentTemplateId) {
      try {
        localStorage.setItem(CURRENT_TEMPLATE_KEY, currentTemplateId);
      } catch (error) {
        console.error('Failed to save current template to localStorage:', error);
      }
    }
  }, [currentTemplateId]);

  // Update the selected fields for the current template
  const updateTemplateFields = (templateId: string, fields: string[]) => {
    setTemplates(prev => ({
      ...prev,
      [templateId]: {
        ...prev[templateId],
        selectedFields: fields,
      },
    }));
  };

  // Reset a specific template to its default
  const resetTemplate = (templateId: string) => {
    if (DEFAULT_CONFIGS[templateId]) {
      setTemplates(prev => ({
        ...prev,
        [templateId]: { ...DEFAULT_CONFIGS[templateId] },
      }));
    }
  };

  // Reset all templates to defaults
  const resetAllTemplates = () => {
    setTemplates({ ...DEFAULT_CONFIGS });
  };

  // Select a template
  const selectTemplate = (templateId: string) => {
    setCurrentTemplateId(templateId);
    return templates[templateId]?.selectedFields || [];
  };

  return {
    templates,
    currentTemplateId,
    updateTemplateFields,
    resetTemplate,
    resetAllTemplates,
    selectTemplate,
  };
}
