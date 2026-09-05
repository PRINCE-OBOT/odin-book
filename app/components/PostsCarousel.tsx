"use client";

import useEmblaCarousel from "embla-carousel-react";
import { useEffect, useState } from "react";
import { ButtonHomeCarousel } from "./Ui";


export function PostsCarousel() {
  const [emblaRef, emblaApi] = useEmblaCarousel({ loop: false });
  const [activeTab, setActiveTab] = useState(0);

  useEffect(() => {
    if (!emblaApi) return;

    const onSelect = () => {
      setActiveTab(emblaApi.selectedScrollSnap());
    };

    emblaApi.on("select", onSelect);

    return () => {
      emblaApi.off("select", onSelect);
    };
  }, [emblaApi]);

  return (
    <div className="embla">
      <div className="flex gap-x-10">
        <ButtonHomeCarousel
          text="For you"
          tab={0}
          activeTab={activeTab}
          emblaApi={emblaApi}
        />
        <ButtonHomeCarousel
          text="Following"
          tab={1}
          activeTab={activeTab}
          emblaApi={emblaApi}
        />
      </div>

      <div className="embla__viewport" ref={emblaRef}>
        <div className="embla__container">
          <div className="embla__slide border-amber-500 border-2">Slide 1</div>
          <div className="embla__slide border-amber-500 border-2">Slide 2</div>
          <div className="embla__slide border-amber-500 border-2">Slide 3</div>
        </div>
      </div>
    </div>
  );
}
