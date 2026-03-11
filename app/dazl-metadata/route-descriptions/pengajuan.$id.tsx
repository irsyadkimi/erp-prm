import { mockProposals } from "~/data/proposals";

interface SuggestedRoute {
  title: string;
  uri: string;
}

interface RouteDescription {
  suggestedRoutes: SuggestedRoute[];
  itemTitle: string;
}

export function getRouteDescription(): RouteDescription {
  return {
    suggestedRoutes: mockProposals.map((proposal) => ({
      title: proposal.title,
      uri: `/pengajuan/${proposal.id}`,
    })),
    itemTitle: "Detail Pengajuan",
  };
}
