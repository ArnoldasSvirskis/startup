import { AlertTriangle } from "lucide-react";

export default function Anomalies() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-poppins font-bold text-foreground">Anomalies</h1>
        <p className="text-muted-foreground font-inter mt-2">
          Detect and investigate unusual patterns in your data
        </p>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Anomaly summary cards */}
        <div className="bg-card border rounded-lg p-6">
          <div className="flex items-center gap-3 mb-2">
            <AlertTriangle size={20} className="text-orange-500" />
            <h3 className="text-sm font-inter font-medium text-muted-foreground">Critical</h3>
          </div>
          <p className="text-2xl font-inter font-bold text-foreground">0</p>
        </div>
        
        <div className="bg-card border rounded-lg p-6">
          <div className="flex items-center gap-3 mb-2">
            <AlertTriangle size={20} className="text-yellow-500" />
            <h3 className="text-sm font-inter font-medium text-muted-foreground">Warning</h3>
          </div>
          <p className="text-2xl font-inter font-bold text-foreground">0</p>
        </div>
        
        <div className="bg-card border rounded-lg p-6">
          <div className="flex items-center gap-3 mb-2">
            <AlertTriangle size={20} className="text-blue-500" />
            <h3 className="text-sm font-inter font-medium text-muted-foreground">Info</h3>
          </div>
          <p className="text-2xl font-inter font-bold text-foreground">0</p>
        </div>
      </div>
      
      <div className="bg-card border rounded-lg p-6">
        <h3 className="text-lg font-poppins font-semibold text-foreground mb-4">Anomaly Detection Results</h3>
        
        <div className="h-64 bg-muted rounded-lg flex items-center justify-center">
          <div className="text-center">
            <AlertTriangle size={48} className="text-muted-foreground mx-auto mb-4" />
            <p className="text-muted-foreground font-inter text-lg mb-2">No anomalies detected</p>
            <p className="text-muted-foreground font-inter text-sm">Configure your anomaly detection parameters to start monitoring</p>
          </div>
        </div>
      </div>
    </div>
  );
}