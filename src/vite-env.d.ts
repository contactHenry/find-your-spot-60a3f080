/// <reference types="vite/client" />

declare module "@tensorpass/aiconnect-elements/aiconnect-elements.js";

declare namespace JSX {
  interface IntrinsicElements {
    "aiconnect-chat": React.DetailedHTMLProps<React.HTMLAttributes<HTMLElement>, HTMLElement> & {
      variant?: "inline" | "panel" | "popup" | "page";
      system?: string;
      heading?: string;
      intro?: string;
      placeholder?: string;
      suggestions?: string;
      "tool-labels"?: string;
      approval?: string;
      "site-key"?: string;
      "hide-launcher"?: string;
    };
  }
}
