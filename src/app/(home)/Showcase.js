import Bits from "@/app/components/Bits";
import Footer from "@/app/components/Footer";
import A from "@/app/components/A";
import { experience, projects, previously } from "./content";

// the company's own colour, shown only while its link is hovered
function tint(r) {
  const [bg, ink] = r.tint;
  return { "--tint": bg, "--tint-ink": ink };
}

// The home page: a few lines that say the most, then one grid of tiles, where
// I work and study first and what I have built after.
export default function Showcase() {
  return (
    <>
      <main>
        <section className="row points" aria-label="About">
          {/* plain sentences; a name takes its own colour only under the cursor */}
          <ul>
            <li>
              I learned to code at 9 and made my first dollar online at 11.
            </li>
            <li>
              I&rsquo;ve studied computer science at the{" "}
              <A href="https://uwaterloo.ca" className="tinted" style={tint({ tint: ["#ffd54f", "#000"] })}>University of Waterloo</A>.
            </li>
            <li>
              I was an early engineer at <A href="https://polymarket.com" className="tinted" style={tint({ tint: ["#2e5cff", "#fff"] })}>Polymarket</A>, and won{" "}
              <A href="https://hackthenorth.com" className="tinted" style={tint({ tint: ["#bd580f", "#fff"] })}>Hack the North</A> in 2025.
            </li>
            <li>
              Most recently, I bootstrapped a side project with friends to $300k/mo in five
              months.
            </li>
            <li>
              In my free time, I go down Wikipedia rabbit holes and listen to the same song 40 times
              in a row.
            </li>
          </ul>
        </section>

        <section className="row work" aria-label="Work">
          {[...experience, ...projects].map((p) => (
            <article key={p.name} data-resolve>
              <A className="shot" href={p.href} tabIndex={-1} aria-hidden="true">
                <Bits cell={p.flat ? 1 : 2} tile={p.flat ? 8 : 4} grain={p.flat ? 2 : 1} dither={Boolean(p.flat)} lift={p.lift}>
                  <img {...p.picture} alt="" decoding="async" />
                  {p.video && <video src={p.video} muted loop playsInline preload="none" />}
                </Bits>
              </A>
              <div className="meta">
                <h2>
                  <A href={p.href}>{p.name}</A>
                  {p.code && (
                    <A className="more" href={p.code}>
                      code
                    </A>
                  )}
                </h2>
                {p.dates && <span>{p.dates}</span>}
              </div>
              <p className="meta">
                <span>{p.what}</span>
                {p.where && <span>{p.where}</span>}
              </p>
              {p.facts && (
                <ul>
                  {p.facts.map((fact) => (
                    <li key={fact}>{fact}</li>
                  ))}
                </ul>
              )}
            </article>
          ))}
        </section>
      </main>

      <Footer>
        <div>
          <h3 className="label">Previously</h3>
          <ul>
            {previously.map((r) => (
              <li key={r.href}>
                {r.what} at{" "}
                <A href={r.href} className="tinted" style={tint(r)}>
                  {r.name}
                </A>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h3 className="label">Also built</h3>
          <ul>
            <li>
              <A href="https://github.com/martin226/litenet">litenet</A>, a deep learning framework
              from scratch in C++
            </li>
            <li>
              <A href="https://github.com/martin226?tab=repositories&q=&type=source">
                Everything else
              </A>
            </li>
          </ul>
        </div>
      </Footer>
    </>
  );
}
