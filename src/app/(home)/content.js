import { getImageProps } from "next/image";
import SlideItIn from "@/app/assets/projects/slideitin.webp";
import Twirl from "@/app/assets/projects/twirl.webp";
import VibeDrawPoster from "@/app/assets/projects/vibedraw-poster.jpg";
import MakeItJakesPoster from "@/app/assets/projects/makeitjakes-poster.jpg";
import PolymarketTile from "@/app/assets/logos/polymarket-mark.svg";
import WaterlooTile from "@/app/assets/logos/waterloo-mark.svg";

// What the home page shows. A plain module, so the server pages can preload a
// view's pictures and the client component can draw them.

// A tile is half the page wide (the whole width on a phone); ask for no more.
const SIZES = "(max-width: 899px) 100vw, 640px";

// Photos and screenshots go through the image optimiser at the tile's size.
// Logos are tiny SVGs and are used as they are.
function picture(image) {
  if (image.src.endsWith(".svg")) return { src: image.src };
  const { props } = getImageProps({ src: image, alt: "", sizes: SIZES, loading: "eager" });
  return { src: props.src, srcSet: props.srcSet, sizes: props.sizes };
}

// Each tile is the brand's mark, without the wordmark, on its own colour.
export const experience = [
  {
    name: "Polymarket",
    href: "https://polymarket.com",
    what: "Engineering",
    where: "New York, NY",
    dates: "Sep 2025 – Oct 2026",
    picture: picture(PolymarketTile),
    flat: true,
  },
  {
    name: "University of Waterloo",
    href: "https://uwaterloo.ca",
    what: "Computer science",
    picture: picture(WaterlooTile),
    flat: true,
    // Black would dither to solid black and look already resolved, so before it
    // resolves this tile gets a dark dithered ground, a little heavier than the other one.
    lift: 0.1,
  },
];

export const projects = [
  {
    name: "Vibe Draw",
    href: "https://tryvibedraw.com",
    code: "https://github.com/martin226/vibe-draw",
    video: "/videos/vibedraw.mp4",
    picture: picture(VibeDrawPoster), // a still from the video, shown until it plays
    what: "Cursor for 3D modeling",
    facts: ["3M+ views, 2,000+ GitHub stars", "Inbound interest from Sequoia, a16z, GC"],
  },
  {
    name: "Make It Jake's",
    href: "https://jakesresu.me",
    code: "https://github.com/martin226/makeitjakes",
    video: "/videos/makeitjakes.mp4",
    picture: picture(MakeItJakesPoster),
    what: "Any resume into Jake's Resume template",
    facts: ["10,000+ users", "Idea to production in under 2 days"],
  },
  {
    name: "Slide it In",
    href: "https://justslideitin.com",
    code: "https://github.com/martin226/slideitin",
    picture: picture(SlideItIn),
    what: "Documents into slide decks",
    facts: ["1,000+ users in the first 24 hours"],
  },
  {
    name: "Twirl",
    href: "https://dorahacks.io/buidl/21695",
    code: "https://github.com/martin226/twirl",
    picture: picture(Twirl),
    what: "Text and images into 3D-printable models",
    facts: ["2nd place overall at UofTHacks 2025", "Built in 36 hours"],
  },
];

export const previously = [
  { what: "Engineering", name: "Shopify", tint: ["#5e8e3e", "#fff"], href: "https://shopify.com" },
  { what: "Engineering", name: "Browserbase", tint: ["#f03603", "#fff"], href: "https://browserbase.com" },
  { what: "ML research", name: "Sunnybrook", tint: ["#00703c", "#fff"], href: "https://sunnybrook.ca/research/" },
  { what: "Research", name: "UWaterloo", tint: ["#ffd54f", "#000"], href: "https://cs.uwaterloo.ca/~dbarrada/" },
];
