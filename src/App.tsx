import CloseButton from "@/islands/CloseButton.tsx";
import GlyphsBackground from "@/islands/GlyphsBackground.tsx";
import ParticipantList from "@/islands/ParticipantList.tsx";
import { Countdown } from "@/islands/Countdown.tsx";

export function HomePage() {
  return (
    <div class="relative min-h-screen px-4 py-8 mx-auto text-white">
      <h1 class="text-6xl text-center drop-shadow-2xl drop-shadow-purple-400 font-bold font-title m-5 justify-self-center max-inline-screen">
        Counter Fresh
      </h1>
      <ParticipantList />
    </div>
  );
}

export function AboutPage() {
  return (
    <main>
      <div class="relative min-h-screen px-4 py-8 mx-auto text-white">
        <h1 class="text-6xl text-center drop-shadow-2xl drop-shadow-purple-400 font-bold font-title m-5 justify-self-center max-inline-screen">
          About
        </h1>
        <div class="flex-row gap-5 justify-center items-center">
          <p class="text-center text-lg drop-shadow-2xl drop-shadow-purple-400">
            This Application is a simple counter with an animated experience to
            make it more fun !
          </p>
          <Countdown />
        </div>
      </div>
    </main>
  );
}

export function App({ pathname }: { pathname?: string } = {}) {
  const currentPath =
    pathname ??
    (typeof window !== "undefined" ? window.location.pathname : "/");

  return (
    <>
      <CloseButton />
      <GlyphsBackground />
      {currentPath === "/about" ? <AboutPage /> : <HomePage />}
    </>
  );
}
