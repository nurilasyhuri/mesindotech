/// <reference path="../.astro/types.d.ts" />

declare namespace App {
  interface PortalUser {
    id: number;
    email: string;
    name: string;
    role: string;
    status: string;
    company: string;
    phone: string;
  }

  interface Locals {
    user: PortalUser | null;
    sessionTokenHash: string | null;
    csrfToken: string | null;
    memberUser: PortalUser | null;
    memberSessionTokenHash: string | null;
    memberCsrfToken: string | null;
  }
}
