import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function middleware(request: NextRequest) {
  // 1. Identificamos a qué página intenta entrar el usuario
  const path = request.nextUrl.pathname;

  // 2. Definimos qué rutas son públicas (las que no ocupan candado)
  const isPublicRoute = path === '/signin' || path === '/signup';

  // 3. Buscamos el "gafete" oficial de BetterAuth en las cookies del navegador.
  // (Busca la versión normal para local, y la versión Segura para cuando lo subas a producción)
  const sessionToken = 
    request.cookies.get('better-auth.session_token')?.value || 
    request.cookies.get('__Secure-better-auth.session_token')?.value;

  // 4. Lógica del Guardia de Seguridad:
  
  // Si quiere entrar a una zona protegida (ej. /dashboard) pero NO trae gafete -> ¡Rebotado al login!
  if (!isPublicRoute && !sessionToken) {
    return NextResponse.redirect(new URL('/signin', request.url));
  }

  // Si YA trae gafete, pero intenta entrar a la página de "/signin" -> ¡Lo pasamos directo al panel!
  if (isPublicRoute && sessionToken) {
    return NextResponse.redirect(new URL('/', request.url)); 
  }

  // Si todo está en orden, le abrimos la puerta
  return NextResponse.next();
}

// 5. Le decimos al guardia en qué pasillos debe vigilar
export const config = {
  matcher: [
    /*
     * Protege TODAS las rutas del sistema EXCEPTO:
     * - api (rutas de backend de Next)
     * - _next/static y _next/image (archivos de diseño e imágenes)
     * - favicon.ico y carpeta public
     */
    '/((?!api|_next/static|_next/image|favicon.ico|images).*)',
  ],
};