'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Badge,
  Button,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@denexapp/ciri-ui';
import { PasskeyAuthActions } from './passkey-auth-actions';
import {
  brandGroup,
  brandLink,
  headerInner,
  headerRoot,
  navLink,
  navLinkActive,
  navList,
  rightGroup,
  userPill,
} from './site-header.css';

interface SiteHeaderProps {
  user: {
    id: string;
    name: string;
  } | null;
}

const AUTH_NAV_ITEMS = [
  { href: '/dashboard', label: 'Dashboard' },
  { href: '/movements', label: 'Movements' },
  { href: '/account', label: 'Account' },
] as const;

export function SiteHeader({ user }: SiteHeaderProps) {
  const pathname = usePathname();
  const [authDialogOpen, setAuthDialogOpen] = useState(false);

  return (
    <header className={headerRoot}>
      <div className={headerInner}>
        <div className={brandGroup}>
          <Link href="/" className={brandLink}>
            BorderTracker
          </Link>

          {user ? (
            <nav aria-label="Main navigation" className={navList}>
              {AUTH_NAV_ITEMS.map((item) => {
                const isActive = pathname === item.href || pathname.startsWith(`${item.href}/`);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={[navLink, isActive ? navLinkActive : undefined]
                      .filter(Boolean)
                      .join(' ')}
                  >
                    {item.label}
                  </Link>
                );
              })}
            </nav>
          ) : null}
        </div>

        <div className={rightGroup}>
          {user ? (
            <Link href="/account" className={userPill}>
              <span>{user.name}</span>
              <Badge variant="accent" size="sm">
                Passkey
              </Badge>
            </Link>
          ) : (
            <Button variant="primary" size="sm" onClick={() => setAuthDialogOpen(true)}>
              Sign in
            </Button>
          )}
        </div>
      </div>

      <Dialog open={authDialogOpen} onOpenChange={setAuthDialogOpen}>
        <DialogContent size="sm">
          <DialogHeader>
            <DialogTitle>Sign in with Passkey</DialogTitle>
            <DialogDescription>
              Use an existing passkey or create a new passkey account — no email or password
              required.
            </DialogDescription>
          </DialogHeader>
          <PasskeyAuthActions
            redirectTo={pathname === '/' ? '/dashboard' : undefined}
            onSuccess={() => setAuthDialogOpen(false)}
          />
        </DialogContent>
      </Dialog>
    </header>
  );
}
