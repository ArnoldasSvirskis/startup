import { PortfolioYoYCard } from '@/features/dashboard/components/PortfolioYoYCard';
import { PortfolioElectricityCard } from '@/features/dashboard/components/PortfolioElectricityCard';
import { NormalizedIntensityCard } from '@/features/dashboard/components/NormalizedIntensityCard';
import { WeatherNormalizedCard } from '@/features/dashboard/components/WeatherNormalizedCard';
import { AfterHoursShareCard } from '@/features/dashboard/components/AfterHoursShareCard';
import { TopBuildingsYoYWidget } from '@/features/dashboard/components/TopBuildingsYoYWidget';
import { TopBuildingsPerM2Widget } from '@/features/dashboard/components/TopBuildingsPerM2Widget';
import { PortfolioTrendChart } from '@/features/dashboard/components/PortfolioTrendChart';

const CUSTOMER_ID = 75;

export default function Dashboard() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-poppins font-bold text-foreground">Dashboard</h1>
        <p className="text-muted-foreground font-inter mt-2">
          Overview of your analytics and key performance indicators
        </p>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <PortfolioElectricityCard customerId={CUSTOMER_ID} />
        <NormalizedIntensityCard customerId={CUSTOMER_ID} />
        <WeatherNormalizedCard customerId={CUSTOMER_ID} />
        <AfterHoursShareCard customerId={CUSTOMER_ID} />
      </div>
      
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <TopBuildingsYoYWidget customerId={CUSTOMER_ID} />
        <TopBuildingsPerM2Widget customerId={CUSTOMER_ID} />
      </div>
      
      <div>
        <PortfolioTrendChart customerId={CUSTOMER_ID} />
      </div>
    </div>
  );
}
