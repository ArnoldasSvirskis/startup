import { useState } from "react";
import { User, Bell, Shield, Map } from "lucide-react";
import { useMapSettings } from "@/hooks/useAccountingPeriodSettings";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";

type SettingsTab = 'profile' | 'notifications' | 'security' | 'data-sources';

export default function Settings() {
  const [activeTab, setActiveTab] = useState<SettingsTab>('data-sources');
  const { settings, updateSettings } = useMapSettings();
  const [localMapboxToken, setLocalMapboxToken] = useState(settings.mapboxToken || '');

  const handleSaveDataSources = () => {
    if (!localMapboxToken.trim()) {
      toast.error("Please enter a Mapbox token");
      return;
    }
    updateSettings({ mapboxToken: localMapboxToken.trim() });
    toast.success("Settings saved successfully");
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-poppins font-bold text-foreground">Settings</h1>
        <p className="text-muted-foreground font-inter mt-2">
          Configure your dashboard preferences and system settings
        </p>
      </div>
      
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Settings navigation */}
        <div className="bg-card border rounded-lg p-6">
          <h3 className="text-lg font-poppins font-semibold text-foreground mb-4">Categories</h3>
          
          <nav className="space-y-2">
            {[
              { icon: User, label: "Profile", id: 'profile' as SettingsTab },
              { icon: Bell, label: "Notifications", id: 'notifications' as SettingsTab },
              { icon: Shield, label: "Security", id: 'security' as SettingsTab },
              { icon: Map, label: "Map Settings", id: 'data-sources' as SettingsTab },
            ].map((item) => (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center gap-3 px-3 py-2 text-sm font-inter font-medium rounded-lg transition-colors ${
                  activeTab === item.id
                    ? "bg-dashboard-primary text-white"
                    : "text-muted-foreground hover:text-foreground hover:bg-muted"
                }`}
              >
                <item.icon size={16} />
                {item.label}
              </button>
            ))}
          </nav>
        </div>
        
        {/* Settings content */}
        <div className="lg:col-span-3 bg-card border rounded-lg p-6">
          {activeTab === 'profile' && (
            <>
              <h3 className="text-lg font-poppins font-semibold text-foreground mb-4">Profile Settings</h3>
              
              <div className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-inter font-medium text-foreground">Full Name</label>
                    <div className="mt-2 p-3 bg-muted rounded-lg text-sm font-inter text-muted-foreground">
                      Not configured
                    </div>
                  </div>
                  
                  <div>
                    <label className="text-sm font-inter font-medium text-foreground">Email</label>
                    <div className="mt-2 p-3 bg-muted rounded-lg text-sm font-inter text-muted-foreground">
                      Not configured
                    </div>
                  </div>
                </div>
                
                <div>
                  <label className="text-sm font-inter font-medium text-foreground">Role</label>
                  <div className="mt-2 p-3 bg-muted rounded-lg text-sm font-inter text-muted-foreground">
                    Analytics User
                  </div>
                </div>
                
                <div className="flex gap-3 pt-4">
                  <button className="px-4 py-2 text-sm font-inter font-medium bg-dashboard-primary text-white rounded-lg hover:bg-dashboard-primary/90">
                    Save Changes
                  </button>
                  <button className="px-4 py-2 text-sm font-inter font-medium bg-secondary text-secondary-foreground rounded-lg hover:bg-secondary/80">
                    Cancel
                  </button>
                </div>
              </div>
            </>
          )}

          {activeTab === 'data-sources' && (
            <>
              <h3 className="text-lg font-poppins font-semibold text-foreground mb-4">Map Configuration</h3>
              
              <div className="space-y-6">
                <div className="space-y-4">
                  <div>
                    <Label htmlFor="mapbox-token" className="text-sm font-inter font-medium text-foreground">
                      Mapbox Access Token
                    </Label>
                    <p className="text-sm text-muted-foreground mt-1 mb-2">
                      Required for the building map visualization. Get your token from{' '}
                      <a
                        href="https://account.mapbox.com/access-tokens/"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-dashboard-primary hover:underline"
                      >
                        Mapbox Dashboard
                      </a>
                    </p>
                    <Input
                      id="mapbox-token"
                      type="text"
                      value={localMapboxToken}
                      onChange={(e) => setLocalMapboxToken(e.target.value)}
                      placeholder="pk.eyJ1Ijo..."
                      className="font-mono text-sm"
                    />
                  </div>
                </div>

                <div className="flex gap-3 pt-4">
                  <button 
                    onClick={handleSaveDataSources}
                    className="px-4 py-2 text-sm font-inter font-medium bg-dashboard-primary text-white rounded-lg hover:bg-dashboard-primary/90"
                  >
                    Save Changes
                  </button>
                  <button 
                    onClick={() => {
                      setLocalMapboxToken(settings.mapboxToken || '');
                    }}
                    className="px-4 py-2 text-sm font-inter font-medium bg-secondary text-secondary-foreground rounded-lg hover:bg-secondary/80"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            </>
          )}

          {(activeTab === 'notifications' || activeTab === 'security') && (
            <div className="text-center py-12">
              <p className="text-muted-foreground">This section is not yet configured</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}