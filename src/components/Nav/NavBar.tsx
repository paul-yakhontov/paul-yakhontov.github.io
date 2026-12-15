import React from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { Page } from '@store/store';
import { BRAND_NAME } from 'constants/appConstants';

export function Arrow({ diagonal = false }) {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      aria-hidden="true"
      style={{ transform: diagonal ? 'rotate(-45deg)' : undefined }}
    >
      <path d="M3 12h17m-7-7 7 7-7 7" />
    </svg>
  );
}

export function contacts(pages: Page[]) {
  const links =
    pages
      .find((p) => p.routeName === 'resume')
      ?.components?.find((c) => c.name === 'stack')?.components || [];
  return {
    email: links.find((c) => c.href?.startsWith('mailto:'))?.href,
    linkedIn: links.find((c) => c.label === 'LinkedIn')?.href,
  };
}

export default function NavBar({ pages }: { pages: Page[] }) {
  const { pathname } = useLocation();
  React.useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  const { email } = contacts(pages);
  return (
    <header className="mast">
      <Link className="signature" to="/about" aria-label={BRAND_NAME}>
        <svg
          viewBox="0 0 48 36"
          width="46"
          height="36"
          fill="currentColor"
          aria-hidden="true"
        >
          <path
            fillRule="evenodd"
            d="M1 34V2h13a11 11 0 0 1 0 22H9v10zm8-17h5a4 4 0 0 0 0-8H9z"
          />
          <path d="M20 2h9l5 11 5-11h9L38 21v13h-8V21z" />
        </svg>
        <span>{BRAND_NAME}</span>
      </Link>
      <nav aria-label="Primary">
        {pages.map((p) => (
          <NavLink key={p.routeName} to={'/' + p.routeName}>
            {p.routeName}
          </NavLink>
        ))}
      </nav>
      {email && (
        <a className="contact" href={email}>
          Get in touch <Arrow diagonal />
        </a>
      )}
    </header>
  );
}
