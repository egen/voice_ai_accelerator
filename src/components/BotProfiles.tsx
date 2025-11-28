import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import { ChevronRight } from "lucide-react";
import { useEffect, useState } from "react";

interface Bot {
  id: string;
  name: string;
  status: string;
  industry: string;
  model: string;
  prompts: string;
  description?: string;
  voiceId?: string;
  temperature?: number;
  created?: string;
  recordAudio?: boolean;
}

interface BotProfilesProps {
  onBotSelect?: (bot: Bot) => void;
}

// Helper function to extract industry from bot name or prompt
const extractIndustry = (id: string, prompt: string): string => {
  const idLower = id.toLowerCase();
  const promptLower = prompt.toLowerCase();
  
  if (idLower.includes('health') || idLower.includes('medical') || idLower.includes('patient') || 
      promptLower.includes('medicare') || promptLower.includes('medical') || promptLower.includes('patient')) {
    return "Healthcare";
  }
  if (idLower.includes('financial') || idLower.includes('investment') || 
      promptLower.includes('financial') || promptLower.includes('investment')) {
    return "Finance";
  }
  if (idLower.includes('retail') || idLower.includes('store') || idLower.includes('coffee') ||
      promptLower.includes('product') || promptLower.includes('purchase')) {
    return "Retail";
  }
  if (idLower.includes('restaurant') || idLower.includes('reservation') || idLower.includes('steak')) {
    return "Hospitality";
  }
  if (idLower.includes('audiobook') || idLower.includes('story')) {
    return "Entertainment";
  }
  if (idLower.includes('salesman') || idLower.includes('sales')) {
    return "Sales";
  }
  return "General";
};

// Helper function to extract a clean bot name from ID
const extractBotName = (id: string): string => {
  // Remove common prefixes and clean up the ID
  let name = id
    .replace(/^(promotional-outreach-|customer-outreach-|spec_)/i, '')
    .replace(/-/g, ' ')
    .replace(/_/g, ' ');
  
  // Capitalize each word
  return name.split(' ')
    .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(' ');
};

export function BotProfiles({ onBotSelect }: BotProfilesProps) {
  const [statusFilter, setStatusFilter] = useState("all");
  const [industryFilter, setIndustryFilter] = useState("all");
  const [bots, setBots] = useState<Bot[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchSpecs = async () => {
      try {
        const res = await fetch("https://voice-ai-accelerator-844712207023.us-central1.run.app/v1/specs/?limit=10&offset=0");
        const data = await res.json();
        
        // Transform API response to Bot format
        const transformedBots: Bot[] = data.data.map((spec: any) => {
          const humanLlm = spec.data.human_llm;
          const displayName = spec.data.daily_settings?.display_name || extractBotName(spec.id);
          const industry = extractIndustry(spec.id, humanLlm.prompt);
          
          return {
            id: spec.id,
            name: displayName,
            status: "active", // All fetched specs are considered active
            industry: industry,
            model: humanLlm.model || "Unknown",
            prompts: humanLlm.prompt.substring(0, 100) + "...", // First 100 chars
            description: humanLlm.prompt.substring(0, 200) + "...", // First 200 chars for description
            voiceId: humanLlm.voice_id,
            temperature: humanLlm.temperature,
            created: spec.data.created,
            recordAudio: spec.data.record_audio
          };
        });
        
        setBots(transformedBots);
        setIsLoading(false);
      } catch (err) {
        console.error("Error fetching specs:", err);
        setIsLoading(false);
      }
    };

    fetchSpecs();
  }, []);
  
  const filteredBots = bots.filter(bot => {
    const statusMatch = statusFilter === "all" || bot.status === statusFilter;
    const industryMatch = industryFilter === "all" || bot.industry.toLowerCase() === industryFilter.toLowerCase();
    return statusMatch && industryMatch;
  });
  
  // Get unique industries for filter
  const industries = Array.from(new Set(bots.map(bot => bot.industry)));
  


  return (
    <div className="bg-white rounded-lg border border-gray-200 p-6 h-full flex-col" style={{ display: 'flex', flexDirection: 'column' }}>
      <h2 className="text-xl font-semibold text-slate-800 mb-4">Bot Profiles</h2>
      <div className="flex items-center gap-4 mb-4 flex-shrink-0">
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-40 border-slate-300">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Status</SelectItem>
            <SelectItem value="active">Active</SelectItem>
            <SelectItem value="inactive">Inactive</SelectItem>
          </SelectContent>
        </Select>
        <Select value={industryFilter} onValueChange={setIndustryFilter}>
          <SelectTrigger className="w-48 border-slate-300">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Industries</SelectItem>
            {industries.map(industry => (
              <SelectItem key={industry} value={industry.toLowerCase()}>
                {industry}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      
      <div className="flex-1 overflow-y-auto space-y-2 min-h-0 align-center" style={{ maxHeight: 'calc(5 * 60px)', minHeight: 'calc(5 * 60px)', overflowY: 'auto' }}>
        {isLoading ? (
          <div className="flex items-center justify-center h-full">
            <span className="text-gray-500">Loading bot profiles...</span>
          </div>
        ) : filteredBots.length === 0 ? (
          <div className="flex items-center justify-center h-full">
            <span className="text-gray-500">No bots found.</span>
          </div>
        ) : (
          filteredBots.map((bot) => (
            <div 
              key={bot.id} 
              className="border border-gray-200 rounded-md mb-2 p-3 bg-white hover:bg-slate-50 cursor-pointer transition-colors"
              onClick={() => onBotSelect?.(bot)}
            >
              <div className="flex items-center justify-between">
                <div style={{ display: 'flex', flexDirection: 'column', textAlign: 'left' }}>
                  <span className="text-gray-700 font-medium hover:text-slate-900">
                    {bot.name}
                  </span>
                  <span className="text-xs text-gray-500">{bot.industry}</span>
                  <span className="text-xs text-gray-400 mt-1">{bot.model}</span>
                </div>
                <div className="flex items-center gap-2">
                  <div
                    className="w-3 h-3 rounded-full"
                    style={{
                      backgroundColor: bot.status === 'active' ? '#22c55e' : '#ef4444',
                      minWidth: '12px',
                      minHeight: '12px'
                    }}
                  ></div>
                  <ChevronRight className="w-4 h-4 text-slate-600 transition-transform" />
                </div>
              </div>
            </div>
          ))
        )}
      </div>

    </div>
  );
}