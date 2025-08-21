import { Link as WouterLink } from "wouter";

export function Link({ href, children, className, ...props }) {
  return (
    <WouterLink href={href} className={className} {...props}>
      {children}
    </WouterLink>
  );
}