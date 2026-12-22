export async function api(path, body) {
  const r = await fetch("/api/mcp/" + path, {
    cache: "no-store",
    signal: AbortSignal.timeout(body ? 60000 : 20000),
    ...(body && {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    }),
  });
  if (!r.ok) throw Error("Unavailable");
  return r.json();
}
export async function catalog(path, params) {
  const payload = await api(path + "?" + new URLSearchParams(params));
  const restaurants = path === "food/search",
    im = path.startsWith("im");
  const rows = new Map();
  function walk(v) {
    if (!v || typeof v !== "object") return;
    if (Array.isArray(v)) return v.forEach(walk);
    if (im && v.variants?.length)
      return v.variants.forEach((a) =>
        walk({
          ...a,
          name: [v.name || v.productName, a.displayName || a.name || a.quantity]
            .filter(Boolean)
            .join(" · "),
        }),
      );
    const id =
      (restaurants
        ? v.restaurantId
        : im
          ? v.spinId
          : (v.menuItemId ?? v.itemId)) ?? v.id;
    const name = v.name ?? v.restaurantName ?? v.itemName ?? v.productName;
    const price = v.price ?? v.defaultPrice ?? v.sellingPrice;
    if (
      id &&
      typeof name === "string" &&
      (restaurants || price != null || v.spinId || v.itemId || v.menuItemId)
    ) {
      rows.set(String(id), {
        id: String(id),
        name,
        source: "swiggy-mcp",
        info: restaurants
          ? [v.areaName, v.cuisines?.toString()].filter(Boolean).join(" · ")
          : typeof price === "object"
            ? price?.displayPrice
            : price,
      });
      return;
    }
    Object.values(v).forEach(walk);
  }
  walk(
    restaurants
      ? (payload.restaurants ?? payload)
      : im
        ? (payload.products ?? payload)
        : (payload.items ?? payload.menu ?? payload),
  );
  if (!rows.size) throw Error("Empty catalog");
  return [...rows.values()];
}
