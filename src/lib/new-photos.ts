/**
 * New black-label photos on trial. They are swapped in here, not in prisma/product-photos.ts, because every
 * deployment (previews too) runs the seed on the live database, and the live site must not change yet.
 * At launch: move these entries to product-photos.ts and delete this file.
 */
export type BundledPhoto = { url: string; width: number; height: number; blur: string };

export const newPhotos: Record<string, BundledPhoto> = {
  "syrups/strawberry": { url: "/products/syrups/strawberry-black.png", width: 540, height: 2058, blur: "data:image/webp;base64,UklGRsAAAABXRUJQVlA4WAoAAAAQAAAABAAAEgAAQUxQSD0AAAABYNBIkqJxcTofbJCRy4k5H89M/awhIkIJiZSTSzGxFBC8jccbC9gWaBdgOYDjbwf2vw3YVmBtgdYVY+EAAFZQOCBcAAAA0AMAnQEqBQATAD7RVqNLqCSjIbAIAQAaCUAKYDcAAim2VFWiz7kQAP7cfXH9Wmg/AQnxkG2rcWSDRm7GMDztdhYqX/ilgPPue0y/zt464KQ6d5ss0t65JOhI7AA=" },
  "syrups/mango": { url: "/products/syrups/mango-black.png", width: 540, height: 2058, blur: "data:image/webp;base64,UklGRsYAAABXRUJQVlA4WAoAAAAQAAAABAAAEgAAQUxQSDsAAAABYBTbVpvnAp0pNpoRBjHYYPezot10DRERWliknV2amaWB4e0i0XnAG2AZyB3ofw1ofxWoBSgGWEhHCgBWUDggZAAAAPADAJ0BKgUAEwA+0VajS6gkoyGwCAEAGglkAJ0yga/+A2UV25BKCdAA/r2W/AQQjE2GXoa19HQ65/HicrfFqH3EpgWbxgb8xWbNTwo/HTb2MR+tBZ0Wmc/oO7sdsXVQrSnmUAA=" },
  "syrups/coconut": { url: "/products/syrups/coconut-black.png", width: 540, height: 2058, blur: "data:image/webp;base64,UklGRr4AAABXRUJQVlA4WAoAAAAQAAAABAAAEgAAQUxQSDwAAAABcBXJthNdF+hMNpIRCjHo4CvH7c0aIiKiVEY0mohCEZFKv5Nen7RoR4wHjgce/27c/y5cJ84RYzcsQwdWUDggXAAAAJADAJ0BKgUAEwA+0VSjS6gkoyGwCAEAGgllAABSkoBmWdISYmgA/kp1fCdBjbvnOgY8mUNYb0Otp7v96MrUlh9E9Fmm7/2n0IQV+6IlExlyKfvhrx7CwA+XUgAA" },
};

/** The new photo that replaces a bundled one. Photos uploaded in the admin are left alone. */
export function replacementFor(url: string): BundledPhoto | undefined {
  const m = /^\/products\/([^/]+)\/(.+?)(?:-v\d+|-can)?\.png$/.exec(url);
  return m ? newPhotos[`${m[1]}/${m[2]}`] : undefined;
}
