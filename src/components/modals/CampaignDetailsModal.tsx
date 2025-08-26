import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ChevronDown, ChevronUp, RefreshCw, AlertTriangle } from "lucide-react";
import { useState } from "react";
import { CampaignDetails } from "@/types/adAnalytics";
import { cn } from "@/lib/utils";

interface CampaignDetailsModalProps {
  isOpen: boolean;
  onClose: () => void;
  skuTitle: string;
  campaigns: CampaignDetails[];
  isLoading?: boolean;
}

export function CampaignDetailsModal({ isOpen, onClose, skuTitle, campaigns, isLoading = false }: CampaignDetailsModalProps) {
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
      <DialogContent className="max-w-[95vw] sm:max-w-4xl lg:max-w-6xl max-h-[90vh] overflow-y-auto mx-4 sm:mx-auto">
        <DialogHeader>
          <DialogTitle className="text-lg sm:text-xl font-semibold">
            Active Campaign Details ({campaigns.length} campaigns)
          </DialogTitle>
          <DialogDescription className="text-sm sm:text-base">
            Campaign performance data for SKU: {skuTitle}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 sm:space-y-6 mt-4 sm:mt-6">
          {isLoading ? (
            <div className="flex flex-col items-center justify-center py-8 sm:py-12">
              <div className="p-3 sm:p-4 rounded-full bg-primary/10 mb-3 sm:mb-4">
                <RefreshCw className="h-6 w-6 sm:h-8 sm:w-8 animate-spin text-primary" />
              </div>
              <h3 className="text-base sm:text-lg font-semibold text-foreground mb-2 text-center">Loading Campaign Details</h3>
              <p className="text-xs sm:text-sm text-muted-foreground text-center px-4">
                Fetching campaign information for {skuTitle}...
              </p>
            </div>
          ) : campaigns.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-8 sm:py-12">
              <div className="p-3 sm:p-4 rounded-full bg-muted/20 mb-3 sm:mb-4">
                <AlertTriangle className="h-6 w-6 sm:h-8 sm:w-8 text-muted-foreground" />
              </div>
              <h3 className="text-base sm:text-lg font-semibold text-foreground mb-2 text-center">No Campaigns Found</h3>
              <p className="text-xs sm:text-sm text-muted-foreground text-center px-4">
                No active campaigns found for {skuTitle}
              </p>
            </div>
          ) : (
            campaigns.map((campaign, index) => (
              <div key={index} className="border rounded-lg bg-card">
                {/* Campaign Header */}
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between p-3 sm:p-4 border-b gap-3 sm:gap-0">
                  <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4">
                    <h3 className="text-sm sm:text-base font-medium">
                      {campaign.name}
                    </h3>
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge 
                        variant={campaign.status === 'ENABLED' ? 'default' : 'secondary'}
                        className={cn(
                          "text-xs",
                          campaign.status === 'ENABLED' ? 'bg-gradient-to-r' : ''
                        )}
                      >
                        {campaign.statusLabel}
                      </Badge>
                      <Badge 
                        variant={campaign.status === 'ENABLED' ? 'default' : 'secondary'}
                        className={cn(
                          "text-xs",
                          campaign.status === 'ENABLED' ? 'bg-gradient-to-r' : ''
                        )}
                      >
                        {campaign.status}
                      </Badge>
                    </div>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => toggleCampaign(campaign.name)}
                    className="flex items-center gap-1 text-blue-600 text-xs sm:text-sm w-full sm:w-auto justify-center sm:justify-start"
                  >
                    {expandedCampaigns[campaign.name] ? 'Collapse' : 'Expand'}
                    {expandedCampaigns[campaign.name] ? (
                      <ChevronUp className="h-3 w-3 sm:h-4 sm:w-4" />
                    ) : (
                      <ChevronDown className="h-3 w-3 sm:h-4 sm:w-4" />
                    )}
                  </Button>
                </div>

                {/* Campaign Content */}
                {expandedCampaigns[campaign.name] && (
                  <div className="p-3 sm:p-4 space-y-3 sm:space-y-4">
                    {/* Performance Table */}
                    <div className="overflow-x-auto">
                      <table className="w-full">
                        <thead>
                          <tr className="border-b border-border">
                            <th className="text-left py-2 sm:py-3 px-2 sm:px-4 font-medium text-xs sm:text-sm text-muted-foreground">Timeframe</th>
                            <th className="text-center py-2 sm:py-3 px-2 sm:px-4 font-medium text-xs sm:text-sm text-muted-foreground">Units Sold</th>
                            <th className="text-center py-2 sm:py-3 px-2 sm:px-4 font-medium text-xs sm:text-sm text-muted-foreground">Spend</th>
                            <th className="text-center py-2 sm:py-3 px-2 sm:px-4 font-medium text-xs sm:text-sm text-muted-foreground">Revenue</th>
                            <th className="text-center py-2 sm:py-3 px-2 sm:px-4 font-medium text-xs sm:text-sm text-muted-foreground">TACOS</th>
                            <th className="text-center py-2 sm:py-3 px-2 sm:px-4 font-medium text-xs sm:text-sm text-muted-foreground">ROAS</th>
                          </tr>
                        </thead>
                        <tbody>
                          {campaign.timeframes.map((timeframe, tfIndex) => (
                            <tr key={tfIndex} className="border-b border-border/50 hover:bg-muted/30">
                              <td className="py-2 sm:py-3 px-2 sm:px-4 font-medium text-xs sm:text-sm">{timeframe.timeframe}</td>
                              <td className="py-2 sm:py-3 px-2 sm:px-4 text-center text-xs sm:text-sm">{timeframe.unitsSold}</td>
                              <td className="py-2 sm:py-3 px-2 sm:px-4 text-center text-xs sm:text-sm">{timeframe.spend}</td>
                              <td className="py-2 sm:py-3 px-2 sm:px-4 text-center text-xs sm:text-sm">{timeframe.revenue}</td>
                              <td className="py-2 sm:py-3 px-2 sm:px-4 text-center">
                                <span className={cn(
                                  "text-xs sm:text-sm",
                                  timeframe.tacosColor === 'red' ? 'text-red-500' : 'text-green-500'
                                )}>
                                  {timeframe.tacos}
                                </span>
                              </td>
                              <td className="py-2 sm:py-3 px-2 sm:px-4 text-center">
                                <span className={cn(
                                  "text-xs sm:text-sm",
                                  timeframe.roasColor === 'red' ? 'text-red-500' : 'text-green-500'
                                )}>
                                  {timeframe.roas}
                                </span>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>

                    {/* Ad Groups & Keywords Section */}
                    <div className="border-t pt-3 sm:pt-4">
                      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-3 gap-3 sm:gap-0">
                        <h4 className="text-xs sm:text-sm font-medium text-center sm:text-left text-muted-foreground">
                          Ad Groups & Keywords
                        </h4>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => toggleAdGroup(campaign.name)}
                          className="flex items-center gap-1 text-blue-600 text-xs sm:text-sm w-full sm:w-auto justify-center sm:justify-start"
                        >
                          {expandedAdGroups[campaign.name] ? 'Collapse' : 'Expand'}
                          {expandedAdGroups[campaign.name] ? (
                            <ChevronUp className="h-3 w-3 sm:h-4 sm:w-4" />
                          ) : (
                            <ChevronDown className="h-3 w-3 sm:h-4 sm:w-4" />
                          )}
                        </Button>
                      </div>

                      {expandedAdGroups[campaign.name] && (
                        <div className="overflow-x-auto">
                          <table className="w-full">
                            <thead>
                              <tr className="border-b border-border">
                                <th className="text-left py-2 sm:py-3 px-2 sm:px-4 font-medium text-xs sm:text-sm text-muted-foreground">Ad Group</th>
                                <th className="text-left py-2 sm:py-3 px-2 sm:px-4 font-medium text-xs sm:text-sm text-muted-foreground">Keywords</th>
                              </tr>
                            </thead>
                            <tbody>
                              {campaign.adGroups.map((adGroup, agIndex) => (
                                <tr key={agIndex} className="border-b border-border/50 hover:bg-muted/30">
                                  <td className="py-2 sm:py-3 px-2 sm:px-4 font-medium text-xs sm:text-sm">{adGroup.name}</td>
                                  <td className="py-2 sm:py-3 px-2 sm:px-4">
                                    <div className="text-xs sm:text-sm text-muted-foreground">
                                      {adGroup.keywords.join(', ')}
                                    </div>
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}