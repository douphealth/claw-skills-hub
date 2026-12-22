import { useLocation } from "react-router-dom";
import { useEffect } from "react";

const NotFound = () => {
  const location = useLocation();

  useEffect(() => {
    console.error("404 Error: User attempted to access non-existent route:", location.pathname);
  }, [location.pathname]);

  return (
    <main id="main-content" className="flex min-h-screen items-center justify-center bg-background px-6">
      <div className="text-center max-w-md">
        <h1 className="mb-4 text-4xl font-bold text-foreground">Page not found</h1>
        <p className="mb-6 text-muted-foreground">This address doesn't exist (error 404). One of these may be what you were after:</p>
        <ul className="space-y-1 text-primary">
          <li><a href="/skills/">Skills directory</a></li>
          <li><a href="/install/">Install guide</a></li>
          <li><a href="/articles/">All articles</a></li>
          <li><a href="/">Homepage</a></li>
        </ul>
      </div>
    </main>
  );
};

export default NotFound;
