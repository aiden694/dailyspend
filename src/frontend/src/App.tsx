import Layout from "@/components/Layout";
import LoginPage from "@/components/LoginPage";
import { Skeleton } from "@/components/ui/skeleton";
import { useInternetIdentity } from "@caffeineai/core-infrastructure";
import {
  Outlet,
  RouterProvider,
  createRootRoute,
  createRoute,
  createRouter,
} from "@tanstack/react-router";
import { Suspense, lazy } from "react";
import { Toaster } from "sonner";

// Lazy-load pages
const DashboardPage = lazy(() => import("@/pages/Dashboard"));
const AddExpensePage = lazy(() => import("@/pages/AddExpense"));
const EditExpensePage = lazy(() => import("@/pages/EditExpense"));

// Auth guard wrapper
function AuthGuard() {
  const { loginStatus, identity } = useInternetIdentity();

  if (loginStatus === "logging-in") {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="space-y-3 w-64">
          <Skeleton className="h-8 w-full" />
          <Skeleton className="h-4 w-3/4" />
          <Skeleton className="h-4 w-1/2" />
        </div>
      </div>
    );
  }

  if (!identity) {
    return <LoginPage />;
  }

  return (
    <Layout>
      <Suspense
        fallback={
          <div className="space-y-4 py-8">
            <Skeleton className="h-32 w-full rounded-xl" />
            <Skeleton className="h-48 w-full rounded-xl" />
          </div>
        }
      >
        <Outlet />
      </Suspense>
    </Layout>
  );
}

// Routes
const rootRoute = createRootRoute({ component: AuthGuard });

const dashboardRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/",
  component: DashboardPage,
});

const addExpenseRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/add",
  component: AddExpensePage,
});

const editExpenseRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/edit/$id",
  component: EditExpensePage,
});

const routeTree = rootRoute.addChildren([
  dashboardRoute,
  addExpenseRoute,
  editExpenseRoute,
]);

const router = createRouter({ routeTree });

declare module "@tanstack/react-router" {
  interface Register {
    router: typeof router;
  }
}

export default function App() {
  return (
    <>
      <RouterProvider router={router} />
      <Toaster richColors position="top-right" />
    </>
  );
}
