// This component provides the shared layout and navigation used throughout FuelTrack. Outlet displays the component associated with the current route.

import { NavLink, Outlet } from "react-router";

function Layout() {
    return (
        <div className="app">
            <header className="app-header">
                <div className="brand">Fuel<span>Track</span></div>
                <p>Fuel your body. Build your strength.</p>
            </header>

            <main className="page-content">
                <div className="demo-notice">
                    CSC336 Project Demo — Shared sample data.
                    Please do not enter private information.
                </div>

                <Outlet />
            </main>

            <nav className="navigation">
                <NavLink to="/" end>
                    <span>⌂</span>
                    Home
                </NavLink>

                <NavLink to="/nutrition">
                    <span>🍴</span>
                    Nutrition
                </NavLink>

                <NavLink to="/workout">
                    <span>🏋</span>
                    Workout
                </NavLink>

                <NavLink to="/progress">
                    <span>📈</span>
                    Progress
                </NavLink>

                <NavLink to="/settings">
                    <span>⚙</span>
                    Settings
                </NavLink>
            </nav>
        </div>
    );
}

export default Layout;
