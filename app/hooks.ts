import useEmblaCarousel from "embla-carousel-react";
import { useEffect, useState } from "react";

export function useScroll(){
      const [lastScrollY, setLastScrollY] = useState(0);
        const [show, setShow] = useState(true);
      
    
        useEffect(() => {
          const handleScroll = () => {
            const currentScrollY = window.scrollY;
      
            if (currentScrollY > lastScrollY) {
              setShow(false);
            } else if (currentScrollY < lastScrollY) {
              setShow(true);
            }
      
            setLastScrollY(currentScrollY);
          };
      
          window.addEventListener("scroll", handleScroll, { passive: true });
          return () => window.removeEventListener("scroll", handleScroll);
        }, [lastScrollY]);

        return { show}
}

export function useEmbla(){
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

      return { activeTab, emblaApi, emblaRef}
}


