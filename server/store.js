import { randomUUID } from "node:crypto";

const seedPartners = [
  { name: "Aurora Live", platform: "Twitch", viewers: 1820, live: true },
  { name: "Nimbus Studio", platform: "YouTube", viewers: 940, live: true },
  { name: "Pixel Forge", platform: "Kick", viewers: 0, live: false },
];

export function createStore() {
  const partners = seedPartners.map((partner) => ({
    id: randomUUID(),
    createdAt: new Date().toISOString(),
    ...partner,
  }));

  return {
    list() {
      return partners
        .slice()
        .sort((a, b) => Number(b.live) - Number(a.live) || b.viewers - a.viewers);
    },
    add({ name, platform, viewers = 0, live = false }) {
      if (!name || typeof name !== "string") {
        throw new Error("name is required");
      }
      if (!platform || typeof platform !== "string") {
        throw new Error("platform is required");
      }
      const partner = {
        id: randomUUID(),
        name: name.trim(),
        platform: platform.trim(),
        viewers: Number.isFinite(Number(viewers)) ? Math.max(0, Math.trunc(Number(viewers))) : 0,
        live: Boolean(live),
        createdAt: new Date().toISOString(),
      };
      partners.push(partner);
      return partner;
    },
    stats() {
      const livePartners = partners.filter((p) => p.live);
      return {
        totalPartners: partners.length,
        livePartners: livePartners.length,
        totalViewers: livePartners.reduce((sum, p) => sum + p.viewers, 0),
      };
    },
  };
}
