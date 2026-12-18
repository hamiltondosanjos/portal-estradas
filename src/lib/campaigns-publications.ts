import collected from './campaigns-published.json' with { type: 'json' };

export interface CampaignImage {
  src: string;
  width: number;
  height: number;
  source: string;
  alt: string;
}

export interface CampaignMaterial {
  source: string;
  title: string;
  alias?: string;
  html: string;
  sections: Array<{ title: string; html: string }>;
  files: number;
  cards: Array<{
    title: string;
    variant: 'ready' | 'brand';
    images: Array<Pick<CampaignImage, 'src' | 'alt' | 'width' | 'height'>>;
    files: Array<{ href: string; name: string; format: string; preview: boolean }>;
    notes: string;
  }>;
}

export interface CampaignPublication {
  source: string;
  publishedOn?: string;
  modifiedOn?: string;
  cover: CampaignImage;
  thumbnail: CampaignImage;
  html: string;
  kit: CampaignMaterial;
}

export const campaignDocuments = collected.campaigns as Record<string, CampaignPublication>;
export const campaignsCollectedOn = collected.collectedOn;
