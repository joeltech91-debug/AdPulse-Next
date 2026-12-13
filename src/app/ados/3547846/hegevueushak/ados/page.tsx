import Script from "next/script";

export const metadata = {
  title: "Ados",
  robots: { index: false, follow: false },
};

export default function AdosPage() {
  return (
    <main
      style={{
        minHeight: "100vh",
        width: "100%",
        margin: 0,
        padding: "16px",
        display: "flex",
        justifyContent: "center",
        alignItems: "flex-start",
        background: "#fff",
      }}
    >
      <div
        id="container-08f82831e4e2366ea008f22740862ac2"
        style={{ width: "100%", maxWidth: "100%" }}
      />
      <Script
        src="https://bauval.org/21/08f82831e4e2366ea008f22740862ac2"
        strategy="afterInteractive"
        data-cfasync="false"
        fetchPriority="high"
      />
    </main>
  );
}
