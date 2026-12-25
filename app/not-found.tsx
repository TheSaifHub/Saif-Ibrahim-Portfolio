import Go from "@/components/Go";
import Water from "@/components/Water";

export const metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <section className="lost" data-tone="dark">
      <Water />
      <h1><span>This page</span> <span>doesn’t exist</span></h1>
      <div><p className="lead">The site was rebuilt, so an old link may have moved.</p><p className="actions"><Go className="btn" href="/">Go to the homepage</Go></p></div>
    </section>
  );
}
