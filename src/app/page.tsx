import HeroScene from "@/components/HeroScene";
import ScrollCameraScene from "@/components/ScrollCameraScene";
import ImageSequence from "@/components/ImageSequence";
import ParallaxCards from "@/components/ParallaxCards";

export default function Home() {
  return (
    <main className="w-full">
      <HeroScene />
      <ScrollCameraScene />
      <ImageSequence />
      <ParallaxCards />
    </main>
  );
}
