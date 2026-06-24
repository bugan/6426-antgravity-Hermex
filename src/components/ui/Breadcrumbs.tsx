import React from 'react';
import { Link } from 'react-router-dom';

interface BreadcrumbItem {
  label: string;
  to?: string;
}

interface BreadcrumbsProps {
  items: BreadcrumbItem[];
}

export const Breadcrumbs: React.FC<BreadcrumbsProps> = ({ items }) => {
  return (
    <nav className="flex items-center gap-xxs py-xs text-body-sm font-inter text-neutral-text" aria-label="Breadcrumb">
      {items.map((item, index) => {
        const isLast = index === items.length - 1;

        return (
          <React.Fragment key={index}>
            {isLast || !item.to ? (
              <span className={isLast ? 'text-neutral-black font-semibold' : 'text-neutral-text'}>
                {item.label}
              </span>
            ) : (
              <Link to={item.to} className="hover:text-primary transition-colors hover:underline">
                {item.label}
              </Link>
            )}
            {!isLast && (
              <span className="material-icons text-body-sm select-none text-neutral-details">
                chevron_right
              </span>
            )}
          </React.Fragment>
        );
      })}
    </nav>
  );
};
