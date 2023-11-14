import { formatNumber } from '@/core/utils/formatters';

interface BuildingMarkerPopupProps {
  buildingName: string;
  address: string;
  consumption: number;
}

export function BuildingMarkerPopup({ buildingName, address, consumption }: BuildingMarkerPopupProps) {
  return (
    <div className="p-3 min-w-[200px]">
      <h3 className="font-semibold text-sm mb-2">{buildingName}</h3>
      <p className="text-xs text-muted-foreground mb-2">{address}</p>
      <div className="flex items-center justify-between text-sm">
        <span className="text-muted-foreground">Annual Consumption:</span>
        <span className="font-semibold">{formatNumber(consumption)} kWh</span>
      </div>
    </div>
  );
}
