export function parseBookingIds(value: string | undefined) {
  const ids = [
    ...new Set(
      (value ?? "")
        .split(",")
        .map((part) => Number(part))
        .filter((id) => Number.isInteger(id) && id > 0),
    ),
  ];
  return ids.slice(0, 24);
}
