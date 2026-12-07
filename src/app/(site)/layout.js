import Footer from "@/app/components/Footer";

export default function SiteLayout({ children }) {
  return (
    <>
      <main>{children}</main>
      <Footer />
    </>
  );
}
