/**
 * A script that runs while the HTML is being read, before the first paint. On
 * the client it is inert text: React doesn't run scripts it renders itself.
 */
export function InlineScript({ html }: { html: string }) {
  return (
    <script
      type={typeof window === "undefined" ? "text/javascript" : "text/plain"}
      suppressHydrationWarning
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}
