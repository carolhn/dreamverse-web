import { Link, NavLink, Outlet } from 'react-router';

export function AppLayout() {
  return (
    <>
      <header>
        <Link to="/">DreamVerse</Link>

        <nav aria-label="Main navigation">
          <NavLink to="/" end>
            Home
          </NavLink>

          <NavLink to="/dream-box">Dream Box</NavLink>

          <NavLink to="/settings">Settings</NavLink>
        </nav>
      </header>

      <main>
        <Outlet />
      </main>
    </>
  );
}
