export const Brand = ({ light, className = "" }: { light?: boolean; className?: string }) => (
  <span className={`inline-flex items-baseline gap-[0.3em] whitespace-nowrap font-titulo leading-none tracking-tight ${light ? "text-branco" : "text-vinho"} ${className}`}><span className="text-[1.75em] font-medium">Our Story</span><span className={`text-[1.75em] font-light ${light ? "text-bege" : "text-marrom"}`}>2028</span></span>
);
