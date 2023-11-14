import { Button } from '@/components/ui/button';
import { EnergyCategory } from '@/types/energy-category';

interface EnergyCategoryToggleProps {
  selectedCategory: EnergyCategory;
  onCategoryChange: (category: EnergyCategory) => void;
}

export function EnergyCategoryToggle({ 
  selectedCategory, 
  onCategoryChange 
}: EnergyCategoryToggleProps) {
  return (
    <div className="flex items-center gap-2 bg-muted/30 p-1 rounded-lg border-[1.5px] border-border w-fit">
      <Button
        variant={selectedCategory === 'electricity' ? 'default' : 'ghost'}
        size="sm"
        onClick={() => onCategoryChange('electricity')}
        className="font-medium"
      >
        Electricity Energy
      </Button>
      <Button
        variant={selectedCategory === 'heating' ? 'default' : 'ghost'}
        size="sm"
        onClick={() => onCategoryChange('heating')}
        className="font-medium"
      >
        Heating Energy
      </Button>
    </div>
  );
}
