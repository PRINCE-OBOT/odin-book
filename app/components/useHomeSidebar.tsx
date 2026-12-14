"use client";

import {
  createContext,
  ReactNode,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState
} from "react";

const SIDEBAR_WIDTH = 320;

type SidebarContextType = {
  isOpen: boolean;
  openSidebar: () => void;
  closeSidebar: () => void;
};

const SidebarContext = createContext<SidebarContextType | null>(null);

export function useSidebar() {
  const ctx = useContext(SidebarContext);
  if (!ctx) throw new Error("useSidebar must be used inside HomeSidebar");
  return ctx;
}

interface HomeSidebarProps {
  children: ReactNode;
  activeTab: number;
  pathname: string;
  /** Your actual sidebar content (profile, links, etc.) */
  sidebarContent: ReactNode;
}

export function HomeSidebar({
  activeTab,
  children,
  pathname,
  sidebarContent
}: HomeSidebarProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [dragOffset, setDragOffset] = useState(0);

  const isOpenRef = useRef(false);
  const isDragging = useRef(false);
  const startX = useRef(0);

  useEffect(() => {
    isOpenRef.current = isOpen;
  }, [isOpen]);

  const openSidebar = useCallback(() => {
    if (isOpenRef.current) return;
    setIsOpen(true);
    setDragOffset(0);
    window.history.pushState({ sidebar: true }, "", window.location.href);
  }, []);

  const closeSidebar = useCallback(() => {
    setIsOpen(false);
    setDragOffset(0);
  }, []);

  // Browser Back button
  useEffect(() => {
    const onPopState = () => {
      if (isOpenRef.current) closeSidebar();
    };

    window.addEventListener("popstate", (e) => {
      if (!e.state.sidebar) onPopState();
    });
    return () => window.removeEventListener("popstate", onPopState);
  }, [closeSidebar]);

  const handleClose = () => {
    if (isOpenRef.current) {
      window.history.back(); // triggers popstate → closeSidebar
    }
  };

  // ---------- Progressive swipe ----------
  // Inside AppSidebar – onTouchStart
  const onTouchStart = (e: React.TouchEvent) => {
    const x = e.touches[0].clientX;
    startX.current = x;

    const isOnForYou = activeTab === 0 && pathname === "/";
    const isNearLeft = x < 80; // small safety edge

    // Allow sidebar drag when:
    // - sidebar is already open, OR
    // - user is on For you tab (the key condition you asked for), OR
    // - near the left edge
    if (isOpenRef.current || isOnForYou || isNearLeft) {
      isDragging.current = true;
    }
  };

  const onTouchMove = (e: React.TouchEvent) => {
    if (!isDragging.current) return;

    const x = e.touches[0].clientX;
    const delta = x - startX.current;

    if (!isOpenRef.current) {
      const offset = Math.max(0, Math.min(delta, SIDEBAR_WIDTH));
      setDragOffset(offset);
    } else {
      const offset = Math.min(0, Math.max(delta, -SIDEBAR_WIDTH));
      setDragOffset(offset);
    }
  };

  const onTouchEnd = () => {
    if (!isDragging.current) return;
    isDragging.current = false;

    if (!isOpenRef.current) {
      if (dragOffset > SIDEBAR_WIDTH * 0.4) {
        openSidebar();
      } else {
        setDragOffset(0);
      }
    } else {
      if (dragOffset < -SIDEBAR_WIDTH * 0.4) {
        handleClose();
      } else {
        setDragOffset(0);
      }
    }
  };

  const getTransform = () => {
    if (isDragging.current || dragOffset !== 0) {
      if (!isOpen) {
        return `translateX(${-SIDEBAR_WIDTH + dragOffset}px)`;
      }
      return `translateX(${dragOffset}px)`;
    }
    return isOpen ? "translateX(0)" : "translateX(-100%)";
  };

  return (
    <SidebarContext.Provider value={{ isOpen, openSidebar, closeSidebar }}>
      <div
        className="relative min-h-screen"
        onTouchStart={onTouchStart}
        onTouchMove={onTouchMove}
        onTouchEnd={onTouchEnd}
      >
        {/* Your homepage content */}
        {children}

        {/* Overlay */}
        <div
          className={`
            fixed inset-0 z-40 bg-white/50 transition-opacity duration-200
            ${isOpen || dragOffset > 20 ? "opacity-100" : "opacity-0 pointer-events-none"}
          `}
          onClick={handleClose}
        />

        {/* Sidebar panel */}
        <aside
          className="fixed top-0 left-0 z-50 h-full bg-white text-black shadow-xl"
          style={{
            width: "100%",
            maxWidth: SIDEBAR_WIDTH,
            transform: getTransform(),
            transition: isDragging.current ? "none" : "transform 0.28s ease-out"
          }}
        >
          {sidebarContent}
        </aside>
      </div>
    </SidebarContext.Provider>
  );
}
