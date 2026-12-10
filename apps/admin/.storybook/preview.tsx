import "@/styles/globals.css";
import "./docs.css";

import addonDocs from "@storybook/addon-docs";
import { definePreview } from "@storybook/react-vite";
import { create } from "storybook/theming";

export default definePreview({
  addons: [addonDocs()],
  parameters: {
    docs: {
      theme: create({ base: "light", fontBase: "var(--typo-primitive-typeface-body)" }),
    },
  },
});
