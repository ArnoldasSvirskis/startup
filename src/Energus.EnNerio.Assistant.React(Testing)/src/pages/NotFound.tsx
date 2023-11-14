import { useLocation } from "react-router-dom";
import { useEffect } from "react";

const NotFound = () => {
  const location = useLocation();

  useEffect(() => {
    console.error(
      "404 Error: User attempted to access non-existent route:",
      location.pathname
    );
  }, [location.pathname]);

  return (
    <div className="min-h-[60vh] flex items-center justify-center">
      <div className="text-center">
        <h1 className="text-4xl font-poppins font-bold text-foreground mb-4">404</h1>
        <p className="text-xl text-muted-foreground font-inter mb-4">Oops! Page not found</p>
        <a 
          href="/" 
          className="inline-flex items-center px-4 py-2 text-sm font-inter font-medium bg-dashboard-primary text-white rounded-lg hover:bg-dashboard-primary/90 transition-colors"
        >
          Return to Dashboard
        </a>
      </div>
    </div>
  );
};

export default NotFound;
