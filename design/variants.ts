import clsx from "clsx";

/** Builds the `xClass[variant][size]` lookup, as on the web. */
export function cross<V extends string, S extends string>(
  base: string,
  variants: Record<V, string>,
  sizes: Record<S, string>,
): Record<V, Record<S, string>> {
  return mapValues(variants, (variant) => mapValues(sizes, (size) => clsx(base, size, variant)));
}

/** Builds the `xClass[variant]` lookup. */
export function single<V extends string>(base: string, variants: Record<V, string>): Record<V, string> {
  return mapValues(variants, (variant) => clsx(base, variant));
}

function mapValues<K extends string, A, B>(source: Record<K, A>, fn: (value: A) => B): Record<K, B> {
  return Object.fromEntries(Object.entries<A>(source).map(([key, value]) => [key, fn(value)])) as Record<
    K,
    B
  >;
}
