import A from "@/app/components/A";

// The row at the bottom of every page. Whatever is passed in sits at the left
// end; Elsewhere always sits at the right.
export default function Footer({ children }) {
  return (
    <section className="row lists">
      {children}
      <div>
        <h3 className="label">Elsewhere</h3>
        <ul>
          <li>
            <A href="https://github.com/martin226/v3">Source code</A>
          </li>
          <li>
            <A href="/llms.txt">Not a human?</A>
          </li>
          <li className="ring">
            <A
              href="https://cs.uwatering.com/#https://martinsit.ca/?nav=prev"
              aria-label="Previous site in the CS webring"
            >
              ←
            </A>
            <A
              className="ring-mark"
              href="https://cs.uwatering.com/#https://martinsit.ca/"
              aria-label="CS webring"
            >
              <img src="https://cs.uwatering.com/icon.black.svg" alt="" />
            </A>
            <A
              href="https://cs.uwatering.com/#https://martinsit.ca/?nav=next"
              aria-label="Next site in the CS webring"
            >
              →
            </A>
          </li>
        </ul>
      </div>
    </section>
  );
}
