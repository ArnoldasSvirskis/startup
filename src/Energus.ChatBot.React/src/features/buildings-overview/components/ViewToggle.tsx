import { Button } from '@/components/ui/button';
import { LineChart, Table } from 'lucide-react';

interface ViewToggleProps {
  activeView: 'chart' | 'table';
  onViewChange: (view: 'chart' | 'table') => void;
}

export function ViewToggle({ activeView, onViewChange }: ViewToggleProps) {
  return (
    <div className="flex items-center gap-2 bg-muted/30 rounded-lg p-1">
      <Button
        variant={activeView === 'chart' ? 'default' : 'outline'}
        size="sm"
        onClick={() => onViewChange('chart')}
        className="gap-2"
      >
        <LineChart size={16} />
        Chart View
      </Button>
      <Button
        variant={activeView === 'table' ? 'default' : 'outline'}
        size="sm"
        onClick={() => onViewChange('table')}
        className="gap-2"
      >
        <Table size={16} />
        Table View
      </Button>
    </div>
  );
}
