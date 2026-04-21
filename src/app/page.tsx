import { HomeContent } from "./home-content";

export default function Home() {
  const showSetupHint =
    !process.env.AUTH_GITHUB_ID ||
    !process.env.AUTH_GITHUB_SECRET ||
    !process.env.AUTH_SECRET;

  return (
    <div className="flex min-h-screen flex-col bg-zinc-50 font-sans dark:bg-black">
      <HomeContent showSetupHint={showSetupHint} />
    </div>
  );
}
