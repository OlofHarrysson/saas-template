declare namespace App {
  interface Locals {
    user: import('./lib/create-auth').SessionData['user'] | null;
    session: import('./lib/create-auth').SessionData['session'] | null;
  }
}
