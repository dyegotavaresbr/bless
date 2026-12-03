import { cn } from "@/lib/utils";
import logo from "@/assets/lanceflix-logo.png";

export function LanceflixLogo({ className }: { className?: string }) {
  return (
    <span className={cn("lanceflix-logo", className)}>
      <img src={logo} width={902} height={245} alt="LANCEFLIX" />
    </span>
  );
}
