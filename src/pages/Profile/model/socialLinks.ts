export const platforms = {
  instagram: "Instagram",
  linkedin: "LinkedIn",
  twitter: "Twitter",
  github: "GitHub",
  behance: "Behance",
  whatsapp: "WhatsApp",
  telegram: "Telegram",
  vk: "VK",
  dribbble: "Dribbble",
  pinterest: "Pinterest",
  threads: "Threads",
};

export type Platform = keyof typeof platforms;
export const platformCodes = Object.keys(platforms) as Platform[];
export interface SocialLink {
  code: string;
  title: string;
}

export function safeLink(value: string) {
  try {
    const url = new URL(value);
    return ["https:", "http:"].includes(url.protocol) ? url.href : undefined;
  } catch {
    return undefined;
  }
}

export function readSocialLinks(id: string, remote?: SocialLink[]): SocialLink[] {
  if (Array.isArray(remote)) return remote;
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(`profile.links.${id}`) ?? "[]");
    return Array.isArray(saved)
      ? saved.filter(
          (link) => link && typeof link.code === "string" && typeof link.title === "string",
        )
      : [];
  } catch {
    return [];
  }
}

export function storeSocialLinks(id: string, links: SocialLink[]) {
  localStorage.setItem(`profile.links.${id}`, JSON.stringify(links));
}
