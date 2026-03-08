import { auth } from "@/auth";

export default auth((req) => {
  const isLoggedIn = !!req.auth;
  const { nextUrl } = req;
  const userRole = req.auth?.user?.role;
  
  const isApiAuthRoute = nextUrl.pathname.startsWith("/api/auth");
  const isAuthRoute = nextUrl.pathname === "/login" || nextUrl.pathname === "/register";

  if (isApiAuthRoute) return null; // allow NextAuth to handle api calls
  
  // redirect logged-in users away from /login
  if (isAuthRoute) {
    if (isLoggedIn) {
      return Response.redirect(new URL("/dashboard", nextUrl));
    }
    return null;
  }
  
  // Protect all /dashboard routes
  if (nextUrl.pathname.startsWith("/dashboard")) {
    if (!isLoggedIn) {
      let callbackUrl = nextUrl.pathname;
      if (nextUrl.search) {
        callbackUrl += nextUrl.search;
      }
      const encodedCallbackUrl = encodeURIComponent(callbackUrl);
      return Response.redirect(new URL(`/login?callbackUrl=${encodedCallbackUrl}`, nextUrl));
    }
    
    // RBAC: Example of restricting /dashboard/admin to ADMIN or SUPERADMIN only
    if (nextUrl.pathname.startsWith("/dashboard/admin")) {
        if (userRole !== "ADMIN" && userRole !== "SUPERADMIN") {
            return Response.redirect(new URL("/dashboard", nextUrl));
        }
    }
    
    // RBAC: Teachers
    if (nextUrl.pathname.startsWith("/dashboard/teacher")) {
        if (userRole !== "TEACHER" && userRole !== "ADMIN" && userRole !== "SUPERADMIN") {
            return Response.redirect(new URL("/dashboard", nextUrl));
        }
    }
    
    // RBAC: Students
    if (nextUrl.pathname.startsWith("/dashboard/student")) {
        if (userRole !== "STUDENT" && userRole !== "ADMIN" && userRole !== "SUPERADMIN") {
            return Response.redirect(new URL("/dashboard", nextUrl));
        }
    }
    
    // RBAC: Parents
    if (nextUrl.pathname.startsWith("/dashboard/parent")) {
        if (userRole !== "PARENT" && userRole !== "ADMIN" && userRole !== "SUPERADMIN") {
            return Response.redirect(new URL("/dashboard", nextUrl));
        }
    }
  }

  return null;
});

export const config = {
  matcher: ['/((?!.+\\.[\\w]+$|_next).*)', '/', '/(api|trpc)(.*)'],
};
