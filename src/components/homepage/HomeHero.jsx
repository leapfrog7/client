import { HomeLink } from "./HomeControls";
import { ProductIcon } from "./ProductIcons";
import FeatureCarousel from "./FeatureCarousel";

export default function HomeHero() {
 return (
  <section aria-labelledby="home-title" className="grid min-w-0 items-center gap-4 sm:gap-7 lg:grid-cols-2 lg:gap-12 2xl:gap-16">
   <div className="min-w-0">
    <h1 id="home-title" className="break-words text-[1.75rem] font-bold leading-tight tracking-tight text-us27-brand sm:text-5xl 2xl:text-6xl">
     <span className="block">Prepare Smarter for</span>
     <span className="mt-1 block bg-gradient-to-r from-blue-700 via-teal-700 to-emerald-700 bg-clip-text text-transparent forced-colors:bg-none forced-colors:text-[CanvasText]">Section Officers</span>
     <span className="mt-1 block">LDCE 2027</span>
    </h1>
    <p className="mt-3 max-w-xl text-sm leading-6 sm:mt-5 text-us27-muted sm:text-lg sm:leading-8">Topic-wise practice, previous-year questions and focused revision, brought together.</p>
    <FeatureCarousel />
    <div className="mt-4 flex flex-wrap items-center sm:mt-5 gap-2 sm:gap-4">
     <HomeLink to="/register" variant="primary" className="max-sm:flex-1"><ProductIcon name="register" />Create an account</HomeLink>
     <HomeLink to="/subscribe" className="!border-yellow-200 !bg-yellow-100 hover:!bg-yellow-200"><ProductIcon name="subscribe" />See Pricing</HomeLink>
    </div>
   </div>
   <img src="/newHome.png" alt="Illustration of digital learning and examination preparation" width="943" height="555" fetchPriority="high" decoding="async" className="mx-auto h-auto max-h-36 w-full min-w-0 max-w-3xl object-contain sm:max-h-none" />
  </section>
 );
}
