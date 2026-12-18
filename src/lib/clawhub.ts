// Tiny helpers kept apart from skillRegistry.ts so pages that only need a command
// don't download the whole registry data.
export const clawhubUrl = (owner: string, slug: string) => `https://clawhub.ai/${owner}/skills/${slug}`;
export const installCommand = (owner: string, slug: string) => `openclaw skills install @${owner}/${slug}`;
