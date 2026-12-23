import Footer from "../../components/layouts/Foooter/Footer";
import Navbar from "../../components/layouts/Navbar/Navbar";

export default function MainLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <>
    <Navbar />
      {children}
      {/* <Footer/> */}
    </>
  );
}
