import { Hero } from "@/components/home/Hero";
import { FeaturedPortfolio } from "@/components/home/FeaturedPortfolio";
import { Services } from "@/components/home/Services";

export default function Home() {
  return (
    <>
      <Hero />
      <FeaturedPortfolio />
      <Services />
    </>
  );
}