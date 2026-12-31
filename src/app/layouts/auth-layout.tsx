import { Link, Outlet } from 'react-router';

export function AuthLayout() {
  return (
    <>
      <header>
        <Link to="/">DreamVerse</Link>
      </header>

      <main>
        <Outlet />
      </main>
    </>
  );
}
