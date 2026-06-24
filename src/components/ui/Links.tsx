import React from 'react';
import { Link as RouterLink } from 'react-router-dom';

interface LinksProps extends React.AnchorHTMLAttributes<HTMLAnchorElement> {
  to?: string;
}

export const Links: React.FC<LinksProps> = ({
  children,
  to,
  href,
  className = '',
  ...props
}) => {
  const baseClass = `
    font-inter text-body-md text-neutral-text hover:text-primary
    focus:outline-none focus:ring-2 focus:ring-color-focus rounded-xs
    active:text-primary-dark transition-colors duration-200
    ${className}
  `;

  if (to) {
    return (
      <RouterLink to={to} className={baseClass} {...(props as any)}>
        {children}
      </RouterLink>
    );
  }

  return (
    <a href={href} className={baseClass} {...props}>
      {children}
    </a>
  );
};
