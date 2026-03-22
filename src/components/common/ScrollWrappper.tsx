import { ReactNode, useEffect, useRef, forwardRef, useImperativeHandle } from "react";

export const ScrollWrapper = forwardRef<
  { scrollToTop: () => void },
  { children: ReactNode; onScrollEnd?: () => void; className?: string }
>(({ children, onScrollEnd, className }, ref) => {
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const hasFiredRef = useRef(false);

  useImperativeHandle(ref, () => ({
    scrollToTop: () => {
      scrollRef.current?.scrollTo({ top: 0, behavior: "smooth" });
    },
  }));

  useEffect(() => {
    const container = scrollRef.current;
    if (!container || !onScrollEnd) return;

    const handleScroll = () => {
      const atBottom = container.scrollTop + container.clientHeight >= container.scrollHeight - 10;

      if (atBottom && !hasFiredRef.current) {
        hasFiredRef.current = true;
        onScrollEnd();
      }

      if (!atBottom) hasFiredRef.current = false;
    };

    container.addEventListener("scroll", handleScroll);
    return () => container.removeEventListener("scroll", handleScroll);
  }, [onScrollEnd]);

  return (
    <div
      ref={scrollRef}
      className={`h-full overflow-y-auto ${className ?? ""}`}
    >
      {children}
    </div>
  );
});

ScrollWrapper.displayName = "ScrollWrapper";
