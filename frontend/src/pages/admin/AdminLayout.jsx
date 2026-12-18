import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext.jsx";
import Icon from "../../components/ui/Icon.jsx";
import { STORE_URL } from "../../config/sites.js";
import logo from "../../assets/images/ic-logo.webp";

const NAV_ITEMS = [
  { to: "/dashboard", label: "Dashboard", icon: "gauge" },
  { to: "/orders", label: "Orders", icon: "box" },
  { to: "/products", label: "Products", icon: "hanger" },
  { to: "/categories", label: "Categories", icon: "tags" },
  { to: "/customers", label: "Customers", icon: "users" },
  { to: "/coupons", label: "Coupons", icon: "ticket" },
  { to: "/reviews", label: "Reviews", icon: "comment" },
  { to: "/enquiries", label: "Enquiries", icon: "envelope" },
  { to: "/delivery", label: "Delivery", icon: "truck" },
  { to: "/security", label: "Security", icon: "lock" },
];

export default function AdminLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  async function handleLogout() {
    await logout();
    navigate("/login", { replace: true });
  }

  return (
    <div className="mx-auto max-w-[1360px] px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-4">
          <img src={logo} alt="IC Electricals" className="h-10 w-auto" />
          <div>
          <h1 className="font-display text-3xl font-bold tracking-tight text-neutral-900">
            Admin
          </h1>
          {user && <p className="mt-1 text-sm text-neutral-500">Signed in as {user.email}</p>}
          </div>
        </div>
        <a
          href={STORE_URL}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-neutral-500 hover:text-neutral-900"
        >
          <Icon name="chevronLeft" className="text-[16px]" />
          View Store
        </a>
      </div>

      <div className="flex flex-col gap-8 lg:flex-row">
        <aside className="lg:w-56 lg:shrink-0">
          <nav className="flex flex-wrap gap-2 lg:flex-col lg:flex-nowrap lg:gap-1">
            {NAV_ITEMS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `flex shrink-0 items-center gap-2.5 rounded-xl px-4 py-2.5 text-sm font-medium transition-colors ${
                    isActive
                      ? "bg-neutral-900 text-white"
                      : "text-neutral-600 hover:bg-neutral-100"
                  }`
                }
              >
                <Icon name={item.icon} className="text-[16px]" />
                {item.label}
              </NavLink>
            ))}
            <button
              type="button"
              onClick={handleLogout}
              className="flex shrink-0 items-center gap-2.5 rounded-xl px-4 py-2.5 text-left text-sm font-medium text-rose-600 transition-colors hover:bg-rose-50"
            >
              <Icon name="signOut" className="text-[16px]" />
              Log Out
            </button>
          </nav>
        </aside>

        <div className="min-w-0 flex-1">
          <Outlet />
        </div>
      </div>
    </div>
  );
}
