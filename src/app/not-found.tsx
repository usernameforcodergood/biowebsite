import Link from "next/link";

export default function NotFound() {
  return (
    <section className="container-page flex min-h-[80svh] flex-col justify-center py-32">
      <h1 className="title-xl max-w-[14ch]">This page isn&rsquo;t here.</h1>
      <p className="lede mt-6 max-w-lg">The address may be mistyped, or the page was part of an older version of the site.</p>
      <p className="mt-10 flex gap-8">
        <Link href="/" className="link">
          Go to the homepage
        </Link>
        <Link href="/#work" className="link">
          See the projects
        </Link>
      </p>
    </section>
  );
}
