import { DataDomain } from '../types/building-analysis';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import { Thermometer, Zap, Cloud } from 'lucide-react';

interface DomainFilterProps {
  selectedDomains: DataDomain[];
  onToggle: (domain: DataDomain) => void;
}

const DOMAIN_CONFIG: Record<DataDomain, { icon: typeof Thermometer; label: string }> = {
  'Microclimate': { icon: Thermometer, label: 'Microclimate' },
  'Electricity Consumption': { icon: Zap, label: 'Electricity' },
  'Outdoor': { icon: Cloud, label: 'Outdoor' },
};

export function DomainFilter({ selectedDomains, onToggle }: DomainFilterProps) {
  return (
    <div className="space-y-2">
      <label className="text-sm font-medium text-foreground">
        Data Domains
      </label>
      <ToggleGroup type="multiple" className="justify-start flex-wrap">
        {(Object.entries(DOMAIN_CONFIG) as [DataDomain, typeof DOMAIN_CONFIG[DataDomain]][]).map(
          ([domain, config]) => {
            const Icon = config.icon;
            const isSelected = selectedDomains.includes(domain);
            
            return (
              <ToggleGroupItem
                key={domain}
                value={domain}
                aria-label={`Toggle ${config.label}`}
                onClick={() => onToggle(domain)}
                data-state={isSelected ? 'on' : 'off'}
                className="gap-2"
              >
                <Icon size={16} />
                {config.label}
              </ToggleGroupItem>
            );
          }
        )}
      </ToggleGroup>
    </div>
  );
}
