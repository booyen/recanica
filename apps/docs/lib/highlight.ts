import "server-only";
import { codeToHtml } from "shiki";

/** Server-rendered dual-theme highlighting. Colours are resolved in globals.css. */
export async function highlight(code: string, lang = "tsx") {
  return codeToHtml(code, {
    lang,
    themes: { light: "github-light", dark: "github-dark-default" },
    defaultColor: false,
  });
}
