import { authed, bad } from "@/lib/server/api";
import { getJson, ServiceError } from "@/lib/server/places";
export const GET = authed(async req => {
  const pts = (new URL(req.url).searchParams.get("pontos") ?? "").split(";").map(p => p.split(",").map(Number));
  if (pts.length < 2 || pts.length > 25 || pts.some(p => p.length !== 2 || !p.every(Number.isFinite))) return bad("Escolha de 2 a 25 pontos.");
  const r = await getJson(`${process.env.OSRM_URL || "https://router.project-osrm.org"}/route/v1/driving/${pts.map(([a, b]) => `${b},${a}`).join(";")}?overview=full&geometries=geojson`);
  const x = r.routes?.[0]; if (!x) throw new ServiceError("Não há rota por terra entre estes pontos.");
  return { km: x.distance / 1000, minutes: x.duration / 60, legs: x.legs.map((l: { distance: number; duration: number }) => ({ km: l.distance / 1000, minutes: l.duration / 60 })), line: x.geometry.coordinates.map(([a, b]: number[]) => [b, a]) };
});
