import { Button } from '@/components/ui/button';
import { EnergyDataType } from '@/types/energy-api';

interface EnergyDataTypeToggleProps {
  selectedType: EnergyDataType;
  onTypeChange: (type: EnergyDataType) => void;
}

export function EnergyDataTypeToggle({ selectedType, onTypeChange }: EnergyDataTypeToggleProps) {
  return (
    <div className="flex gap-2 items-center">
      <span className="text-sm text-muted-foreground font-medium">Data Type:</span>
      <div className="inline-flex rounded-md shadow-sm" role="group">
        <Button
          variant={selectedType === 'full' ? 'default' : 'outline'}
          size="sm"
          onClick={() => onTypeChange('full')}
          className="rounded-r-none"
        >
          Full Month
        </Button>
        <Button
          variant={selectedType === 'working' ? 'default' : 'outline'}
          size="sm"
          onClick={() => onTypeChange('working')}
          className="rounded-none border-l-0"
        >
          Working Hours
        </Button>
        <Button
          variant={selectedType === 'nonWorking' ? 'default' : 'outline'}
          size="sm"
          onClick={() => onTypeChange('nonWorking')}
          className="rounded-l-none border-l-0"
        >
          Non-Working Hours
        </Button>
      </div>
    </div>
  );
}
