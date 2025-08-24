import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ChevronDown, ChevronUp } from "lucide-react";
import { useState } from "react";
import { CampaignDetails } from "@/types/adAnalytics";

interface CampaignDetailsModalProps {
  isOpen: boolean;
  onClose: () => void;
  skuTitle: string;
  campaigns: CampaignDetails[];
}

export function CampaignDetailsModal({ isOpen, onClose, skuTitle, campaigns }: CampaignDetailsModalProps) {
  const [expandedCampaigns, setExpandedCampaigns] = useState<Record<string, boolean>>({});
  const [expandedAdGroups, setExpandedAdGroups] = useState<Record<string, boolean>>({});

  const toggleCampaign = (campaignName: string) => {
    setExpandedCampaigns(prev => ({
      ...prev,
      [campaignName]: !prev[campaignName]
    }));
  };

  const toggleAdGroup = (campaignName: string) => {
    setExpandedAdGroups(prev => ({
      ...prev,
      [campaignName]: !prev[campaignName]
    }));
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-6xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-xl font-semibold">
            Active Campaign Details ({campaigns.length} campaigns)
          </DialogTitle>
          <DialogDescription>
            Campaign performance data for SKU: {skuTitle}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6 mt-6">
          {campaigns.map((campaign, index) => (
            <div key={index} className="border rounded-lg bg-card">
              {/* Campaign Header */}
              <div className="flex items-center justify-between p-4 border-b">
                <div className="flex items-center gap-4">
                  <h3 className="text-base font-medium">
                    {campaign.name}
                  </h3>
                  <div className="flex items-center gap-2">
                    <Badge 
                      variant={campaign.status === 'ENABLED' ? 'default' : 'secondary'}
                      className={campaign.status === 'ENABLED' ? 'bg-green-500 hover:bg-green-600' : ''}
                    >
                      {campaign.statusLabel}
                    </Badge>
                    <Badge 
                      variant={campaign.status === 'ENABLED' ? 'default' : 'secondary'}
                      className={campaign.status === 'ENABLED' ? 'bg-green-500 hover:bg-green-600' : ''}
                    >
                      {campaign.status}
                    </Badge>
                  </div>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => toggleCampaign(campaign.name)}
                  className="flex items-center gap-1 text-blue-600 hover:text-blue-700"
                >
                  {expandedCampaigns[campaign.name] ? 'Collapse' : 'Expand'}
                  {expandedCampaigns[campaign.name] ? (
                    <ChevronUp className="h-4 w-4" />
                  ) : (
                    <ChevronDown className="h-4 w-4" />
                  )}
                </Button>
              </div>

              {/* Campaign Content */}
              {expandedCampaigns[campaign.name] && (
                <div className="p-4 space-y-4">
                  {/* Performance Table */}
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead>
                        <tr className="border-b border-border">
                          <th className="text-left py-3 px-4 font-medium text-sm text-muted-foreground">Timeframe</th>
                          <th className="text-center py-3 px-4 font-medium text-sm text-muted-foreground">Units Sold</th>
                          <th className="text-center py-3 px-4 font-medium text-sm text-muted-foreground">Spend</th>
                          <th className="text-center py-3 px-4 font-medium text-sm text-muted-foreground">Revenue</th>
                          <th className="text-center py-3 px-4 font-medium text-sm text-muted-foreground">TACOS</th>
                          <th className="text-center py-3 px-4 font-medium text-sm text-muted-foreground">ROAS</th>
                        </tr>
                      </thead>
                      <tbody>
                        {campaign.timeframes.map((timeframe, tfIndex) => (
                          <tr key={tfIndex} className="border-b border-border/50 hover:bg-muted/30">
                            <td className="py-3 px-4 font-medium">{timeframe.timeframe}</td>
                            <td className="py-3 px-4 text-center">{timeframe.unitsSold}</td>
                            <td className="py-3 px-4 text-center">{timeframe.spend}</td>
                            <td className="py-3 px-4 text-center">{timeframe.revenue}</td>
                            <td className="py-3 px-4 text-center">
                              <span className={timeframe.tacosColor === 'red' ? 'text-red-500' : 'text-green-500'}>
                                {timeframe.tacos}
                              </span>
                            </td>
                            <td className="py-3 px-4 text-center">
                              <span className={timeframe.roasColor === 'red' ? 'text-red-500' : 'text-green-500'}>
                                {timeframe.roas}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  {/* Ad Groups & Keywords Section */}
                  {/* <div className="border-t pt-4">
                    <div className="flex items-center justify-between mb-3">
                      <h4 className="text-sm font-medium text-center text-muted-foreground">
                        Ad Groups & Keywords
                      </h4>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => toggleAdGroup(campaign.name)}
                        className="flex items-center gap-1 text-blue-600 hover:text-blue-700"
                      >
                        {expandedAdGroups[campaign.name] ? 'Collapse' : 'Expand'}
                        {expandedAdGroups[campaign.name] ? (
                          <ChevronUp className="h-4 w-4" />
                        ) : (
                          <ChevronDown className="h-4 w-4" />
                        )}
                      </Button>
                    </div>

                    {expandedAdGroups[campaign.name] && (
                      <div className="overflow-x-auto">
                        <table className="w-full">
                          <thead>
                            <tr className="border-b border-border">
                              <th className="text-left py-3 px-4 font-medium text-sm text-muted-foreground">Ad Group</th>
                              <th className="text-left py-3 px-4 font-medium text-sm text-muted-foreground">Keywords</th>
                            </tr>
                          </thead>
                          <tbody>
                            {campaign.adGroups.map((adGroup, agIndex) => (
                              <tr key={agIndex} className="border-b border-border/50 hover:bg-muted/30">
                                <td className="py-3 px-4 font-medium">{adGroup.name}</td>
                                <td className="py-3 px-4">
                                  <div className="flex flex-wrap gap-1">
                                    {adGroup.keywords.map((keyword, kIndex) => (
                                      <Badge key={kIndex} variant="secondary" className="text-xs">
                                        {keyword}
                                      </Badge>
                                    ))}
                                  </div>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div> */}
                </div>
              )}
            </div>
          ))}
        </div>
      </DialogContent>
    </Dialog>
  );
}