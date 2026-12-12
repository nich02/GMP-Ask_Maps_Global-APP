import type React from "react";

declare module "react" {
  namespace JSX {
    interface IntrinsicElements {
      "gmp-place-details-compact": React.DetailedHTMLProps<
        React.HTMLAttributes<HTMLElement> & {
          orientation?: "horizontal" | "vertical";
          "truncation-preferred"?: boolean | string;
        },
        HTMLElement
      >;
      "gmp-place-details": React.DetailedHTMLProps<
        React.HTMLAttributes<HTMLElement>,
        HTMLElement
      >;
      "gmp-place-details-place-request": React.DetailedHTMLProps<
        React.HTMLAttributes<HTMLElement> & {
          place?: string;
        },
        HTMLElement
      >;
      "gmp-place-content-config": React.DetailedHTMLProps<
        React.HTMLAttributes<HTMLElement>,
        HTMLElement
      >;
      "gmp-place-all-content": React.DetailedHTMLProps<
        React.HTMLAttributes<HTMLElement>,
        HTMLElement
      >;
      "gmp-place-media": React.DetailedHTMLProps<
        React.HTMLAttributes<HTMLElement> & {
          "lightbox-preferred"?: boolean | string;
          "preferred-size"?: "SMALL" | "MEDIUM" | "LARGE";
        },
        HTMLElement
      >;
      "gmp-place-rating": React.DetailedHTMLProps<
        React.HTMLAttributes<HTMLElement>,
        HTMLElement
      >;
      "gmp-place-type": React.DetailedHTMLProps<
        React.HTMLAttributes<HTMLElement>,
        HTMLElement
      >;
      "gmp-place-price": React.DetailedHTMLProps<
        React.HTMLAttributes<HTMLElement>,
        HTMLElement
      >;
      "gmp-place-open-now-status": React.DetailedHTMLProps<
        React.HTMLAttributes<HTMLElement>,
        HTMLElement
      >;
      "gmp-place-address": React.DetailedHTMLProps<
        React.HTMLAttributes<HTMLElement>,
        HTMLElement
      >;
    }
  }
}
