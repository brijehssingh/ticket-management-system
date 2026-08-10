import { ArrowLeft, SearchX } from "lucide-react";
import { Link } from "react-router-dom";
import { roleHome } from "../constants";
import { useAuth } from "../context/AuthContext";

export default function NotFoundPage() {
  const { user } = useAuth();
  const home = user ? roleHome[user.role] : "/login";

  return (
    <div className="grid min-h-screen place-items-center p-6 text-center">
      <div>
        <SearchX className="mx-auto text-primary" size={54} />
        <h1 className="mt-5 text-4xl font-bold">Page not found</h1>
        <p className="mt-2 text-base-content/60">The page you requested does not exist.</p>
        <Link to={home} className="btn btn-primary mt-6">
          <ArrowLeft size={18} /> Go back
        </Link>
      </div>
    </div>
  );
}
