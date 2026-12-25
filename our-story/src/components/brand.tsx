export const Brand = ({ light, className = "" }: { light?: boolean; className?: string }) => (
  <span className={`inline-flex items-baseline gap-2 font-titulo leading-none ${light ? "text-branco" : "text-vinho"} ${className}`}><em className="text-[1.75em] font-medium">Our Story</em><span className={`text-[1em] font-semibold ${light ? "text-bege" : "text-marrom"}`}>2028</span></span>
);
