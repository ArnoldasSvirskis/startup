import { Building2, Map } from "lucide-react";

export default function BuildingClusterization() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-poppins font-bold text-foreground">Building Clusterization</h1>
        <p className="text-muted-foreground font-inter mt-2">
          Analyze and group buildings based on various characteristics and patterns
        </p>
      </div>
      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Sidebar with cluster controls */}
        <div className="bg-card border rounded-lg p-6">
          <h3 className="text-lg font-poppins font-semibold text-foreground mb-4">Clustering Parameters</h3>
          
          <div className="space-y-4">
            <div>
              <label className="text-sm font-inter font-medium text-foreground">Algorithm</label>
              <div className="mt-2 p-3 bg-muted rounded-lg text-sm font-inter text-muted-foreground">
                K-means (configured)
              </div>
            </div>
            
            <div>
              <label className="text-sm font-inter font-medium text-foreground">Features</label>
              <div className="mt-2 p-3 bg-muted rounded-lg text-sm font-inter text-muted-foreground">
                Size, Type, Location
              </div>
            </div>
            
            <div>
              <label className="text-sm font-inter font-medium text-foreground">Clusters Found</label>
              <div className="mt-2 p-3 bg-dashboard-primary/10 rounded-lg text-sm font-inter font-semibold text-dashboard-primary">
                0 clusters
              </div>
            </div>
            
            <button className="w-full px-4 py-2 text-sm font-inter font-medium bg-dashboard-primary text-white rounded-lg hover:bg-dashboard-primary/90">
              Run Analysis
            </button>
          </div>
        </div>
        
        {/* Main visualization area */}
        <div className="lg:col-span-2 bg-card border rounded-lg p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-poppins font-semibold text-foreground">Cluster Visualization</h3>
            <div className="flex gap-2">
              <Building2 size={20} className="text-muted-foreground" />
              <Map size={20} className="text-muted-foreground" />
            </div>
          </div>
          
          <div className="h-96 bg-muted rounded-lg flex items-center justify-center">
            <div className="text-center">
              <Building2 size={48} className="text-muted-foreground mx-auto mb-4" />
              <p className="text-muted-foreground font-inter text-lg mb-2">Building cluster visualization</p>
              <p className="text-muted-foreground font-inter text-sm">Upload building data to see clustering results</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}