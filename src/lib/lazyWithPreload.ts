import { createElement, lazy, type ComponentType } from "react";

type Module<P> = { default: ComponentType<P> };

/**
 * React.lazy plus `preload()`. Once the module has loaded, the component renders it directly
 * instead of suspending, so a page prefetched on hover opens without a loading state.
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function lazyWithPreload<P = any>(factory: () => Promise<Module<P>>) {
  let loaded: ComponentType<P> | undefined;
  let pending: Promise<Module<P>> | undefined;
  const preload = () =>
    (pending ??= factory().then((m) => {
      loaded = m.default;
      return m;
    }));
  const Lazy = lazy(preload);
  const Component = (props: P) =>
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    createElement((loaded ?? Lazy) as ComponentType<any>, props as any);
  return Object.assign(Component, { preload });
}
