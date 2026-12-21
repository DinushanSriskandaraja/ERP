import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { verifySession } from '@/lib/session';

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // 1. Bypass check for public paths and static assets
  if (
    pathname.startsWith('/_next') ||
    pathname.startsWith('/static') ||
    pathname.startsWith('/favicon.ico') ||
    pathname.startsWith('/login') ||
    pathname.startsWith('/reset-password') ||
    pathname.startsWith('/proposals/share')
  ) {
    return NextResponse.next();
  }

  // 2. Bypass check for public auth/share API endpoints
  if (
    pathname.startsWith('/api/auth') ||
    pathname.startsWith('/api/proposals/share')
  ) {
    return NextResponse.next();
  }

  // 3. Retrieve and verify the auth token cookie
  const token = request.cookies.get('auth-token')?.value;

  let session = null;
  if (token) {
    session = await verifySession(token);
  }

  // 4. Handle unauthenticated requests
  if (!session) {
    // If it's an API request, return 401 Unauthorized
    if (pathname.startsWith('/api')) {
      return NextResponse.json(
        { error: 'Unauthorized: Session expired or invalid.' },
        { status: 401 }
      );
    }
    // If it's a page request, redirect to login page
    const loginUrl = new URL('/login', request.url);
    loginUrl.searchParams.set('next', pathname);
    return NextResponse.redirect(loginUrl);
  }

  // 5. Handle authorization (permissions checks)
  const permissions = session.permissions || [];
  
  // Mapping paths to required permissions
  const permissionMapping = [
    { path: '/leads', perm: 'leads' },
    { path: '/api/leads', perm: 'leads' },
    { path: '/clients', perm: 'clients' },
    { path: '/api/clients', perm: 'clients' },
    { path: '/proposals', perm: 'proposals' },
    { path: '/api/proposals', perm: 'proposals' },
    { path: '/services', perm: 'proposals' },
    { path: '/api/services', perm: 'proposals' },
    { path: '/checklists', perm: 'projects' },
    { path: '/api/checklists', perm: 'projects' },
    { path: '/invoices', perm: 'invoices' },
    { path: '/api/invoices', perm: 'invoices' },
    { path: '/accounts', perm: 'accounts' },
    { path: '/api/accounts', perm: 'accounts' },
    { path: '/employees', perm: 'employees' },
    { path: '/api/employees', perm: 'employees' },
    { path: '/projects', perm: 'projects' },
    { path: '/api/projects', perm: 'projects' },
    { path: '/api/tasks', perm: 'projects' },
  ];

  for (const mapping of permissionMapping) {
    if (pathname.startsWith(mapping.path)) {
      if (!permissions.includes(mapping.perm)) {
        if (pathname.startsWith('/api')) {
          return NextResponse.json(
            { error: `Forbidden: You do not have access to ${mapping.perm}.` },
            { status: 403 }
          );
        }
        // Redirect to homepage with an error message
        const dashboardUrl = new URL('/', request.url);
        dashboardUrl.searchParams.set('error', `You do not have permission to access the ${mapping.perm} module.`);
        return NextResponse.redirect(dashboardUrl);
      }
    }
  }

  // Authenticated and authorized, proceed to next handler
  return NextResponse.next();
}

export const config = {
  // Apply proxy to matches
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
};
