import {
  BrowserRouter as Router,
  Routes,
  Route,
  Link,
  useLocation,
} from "react-router-dom";
import DocumentList from "./components/DocumentList";
import DocumentForm from "./components/DocumentForm";
import ValidateDocument from "./components/ValidateDocument";
import { useTheme } from "./contexts/ThemeContext";

function Navigation() {
  const location = useLocation();
  const { theme, toggleTheme } = useTheme();

  const isActive = (path: string) => location.pathname === path;

  return (
    <nav className="bg-white dark:bg-gray-800 shadow-md mb-8 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          <div className="flex">
            <Link
              to="/"
              className="flex items-center px-4 text-xl font-bold text-blue-600 dark:text-blue-400"
            >
              CPF/CNPJ Validator
            </Link>
            <div className="flex space-x-1 ml-8">
              <Link
                to="/"
                className={`flex items-center px-4 border-b-2 transition-colors ${
                  isActive("/")
                    ? "border-blue-600 text-blue-600 dark:border-blue-400 dark:text-blue-400"
                    : "border-transparent text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-gray-100 hover:border-gray-300 dark:hover:border-gray-600"
                }`}
              >
                Documentos
              </Link>
              <Link
                to="/create"
                className={`flex items-center px-4 border-b-2 transition-colors ${
                  isActive("/create")
                    ? "border-blue-600 text-blue-600 dark:border-blue-400 dark:text-blue-400"
                    : "border-transparent text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-gray-100 hover:border-gray-300 dark:hover:border-gray-600"
                }`}
              >
                Criar
              </Link>
              <Link
                to="/validate"
                className={`flex items-center px-4 border-b-2 transition-colors ${
                  isActive("/validate")
                    ? "border-blue-600 text-blue-600 dark:border-blue-400 dark:text-blue-400"
                    : "border-transparent text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-gray-100 hover:border-gray-300 dark:hover:border-gray-600"
                }`}
              >
                Validar
              </Link>
            </div>
          </div>
          <button
            onClick={toggleTheme}
            className="flex items-center px-4 text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-gray-100 transition-colors"
            aria-label="Toggle dark mode"
          >
            {theme === "dark" ? (
              <svg
                className="w-5 h-5"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z"
                />
              </svg>
            ) : (
              <svg
                className="w-5 h-5"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z"
                />
              </svg>
            )}
          </button>
        </div>
      </div>
    </nav>
  );
}

function Home() {
  return <DocumentList />;
}

function Create() {
  const handleSuccess = () => {
    window.location.href = "/";
  };

  return (
    <div className="max-w-2xl mx-auto">
      <DocumentForm onSuccess={handleSuccess} />
    </div>
  );
}

function Validate() {
  return (
    <div className="max-w-2xl mx-auto">
      <ValidateDocument />
    </div>
  );
}

function App() {
  return (
    <Router>
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 transition-colors">
        <Navigation />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-8">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/create" element={<Create />} />
            <Route path="/validate" element={<Validate />} />
          </Routes>
        </div>
      </div>
    </Router>
  );
}

export default App;
