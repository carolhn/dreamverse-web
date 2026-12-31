import { Link } from 'react-router';

export function NotFoundPage() {
  return (
    <main>
      <h1>404</h1>

      <h2>Page not found</h2>

      <p>The page you are looking for does not exist.</p>

      <Link to="/">Back to home</Link>
    </main>
  );
}
