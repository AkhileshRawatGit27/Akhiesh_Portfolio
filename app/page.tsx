import Desktop from "@/components/Desktop";
export default function Page() {
  return (
    <>
      <a className="skip" href="/portfolio">
        Read the full portfolio
      </a>
      <Desktop />
      <noscript>
        <a href="/portfolio">Akhilesh Rawat · View portfolio</a>
      </noscript>
    </>
  );
}
