import { highlight } from "@/lib/highlight";
import { CodeFrame } from "./code-frame";

/** Server-rendered, Shiki-highlighted code with a copy button. */
export async function CodeBlock({ code, lang = "tsx", title }: { code: string; lang?: string; title?: string }) {
  const html = await highlight(code, lang);
  return <CodeFrame html={html} raw={code} title={title} />;
}
