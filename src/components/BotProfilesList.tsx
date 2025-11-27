import { Button } from "./ui/button";
import { ArrowLeft, ChevronLeft, ChevronRight } from "lucide-react";
import { useEffect, useState } from "react";

export interface BotProfile {
  id: string;
  name: string;
  status: string;
  industry: string;
  model: string;
  description?: string;
  voiceId?: string;
  temperature?: number;
  created?: string;
  recordAudio?: boolean;
  prompt?: string;
}

interface BotProfilesListProps {
  onViewBotDetail: (bot: BotProfile) => void;
  onBack: () => void;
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
  let name = id
    .replace(/^(promotional-outreach-|customer-outreach-|spec_)/i, '')
    .replace(/-/g, ' ')
    .replace(/_/g, ' ');
  
  return name.split(' ')
    .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(' ');
};

export function BotProfilesList({ onViewBotDetail, onBack }: BotProfilesListProps) {
  const [bots, setBots] = useState<BotProfile[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const [itemsPerPage] = useState(9); // 3x3 grid

  useEffect(() => {
    const fetchBots = async () => {
      setIsLoading(true);
      try {
        const offset = (currentPage - 1) * itemsPerPage;
        const res = await fetch(
          `https://voice-ai-accelerator-844712207023.us-central1.run.app/v1/specs/?limit=${itemsPerPage}&offset=${offset}`
        );
        const data = await res.json();
        
        setTotalCount(data.count);
        
        // Transform API response to BotProfile format
        const transformedBots: BotProfile[] = data.data.map((spec: any) => {
          const humanLlm = spec.data.human_llm;
          const displayName = spec.data.daily_settings?.display_name || extractBotName(spec.id);
          const industry = extractIndustry(spec.id, humanLlm.prompt);
          
          return {
            id: spec.id,
            name: displayName,
            status: "active",
            industry: industry,
            model: humanLlm.model || "Unknown",
            description: humanLlm.prompt.substring(0, 200) + "...",
            voiceId: humanLlm.voice_id,
            temperature: humanLlm.temperature,
            created: spec.data.created,
            recordAudio: spec.data.record_audio,
            prompt: humanLlm.prompt
          };
        });
        
        setBots(transformedBots);
      } catch (err) {
        console.error("Error fetching bot profiles:", err);
      } finally {
        setIsLoading(false);
      }
    };

    fetchBots();
  }, [currentPage, itemsPerPage]);

  const totalPages = Math.ceil(totalCount / itemsPerPage);

  const handlePreviousPage = () => {
    if (currentPage > 1) {
      setCurrentPage(currentPage - 1);
    }
  };

  const handleNextPage = () => {
    if (currentPage < totalPages) {
      setCurrentPage(currentPage + 1);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-4">
          <Button
            variant="outline"
            onClick={onBack}
            className="border-slate-300 text-slate-700 hover:bg-slate-100"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Home
          </Button>
        </div>
        
        <div className="flex items-center gap-2">
          <span className="text-sm text-slate-600">
            Page {currentPage} of {totalPages} ({totalCount} total bots)
          </span>
        </div>
      </div>
      
      <div style={{ marginTop: '2%' }}/>
      
      {isLoading ? (
        <div className="flex items-center justify-center h-64">
          <span className="text-gray-500">Loading bot profiles...</span>
        </div>
      ) : bots.length === 0 ? (
        <div className="flex items-center justify-center h-64">
          <span className="text-gray-500">No bot profiles found</span>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {bots.map((bot) => (
              <div key={bot.id} className="bg-white rounded-lg shadow border border-slate-200 p-6 flex flex-col justify-between">
                <div>
                  <h2 className="text-lg font-bold text-slate-900 mb-2">{bot.name}</h2>
                  <div className="text-sm text-slate-600 mb-1">
                    Status: <span className={`font-medium ${bot.status === 'active' ? 'text-green-600' : 'text-red-600'}`}>
                      {bot.status.charAt(0).toUpperCase() + bot.status.slice(1)}
                    </span>
                  </div>
                  <div className="text-sm text-slate-600 mb-1">Industry: <span className="font-medium">{bot.industry}</span></div>
                  <div className="text-sm text-slate-600 mb-1">Model: <span className="font-medium">{bot.model}</span></div>
                  {bot.voiceId && (
                    <div className="text-sm text-slate-600 mb-1">Voice: <span className="font-medium">{bot.voiceId}</span></div>
                  )}
                  <div className="text-xs text-slate-500 mb-2 line-clamp-3">{bot.description}</div>
                </div>
                <Button variant="default" onClick={() => onViewBotDetail(bot)} className="mt-4">View Details</Button>
              </div>
            ))}
          </div>
          
          {/* Pagination Controls */}
          <div className="flex items-center justify-center gap-4 mt-8">
            <Button
              variant="outline"
              onClick={handlePreviousPage}
              disabled={currentPage === 1}
              className="border-slate-300 text-slate-700 hover:bg-slate-100 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <ChevronLeft className="w-4 h-4 mr-2" />
              Previous
            </Button>
            
            <div className="flex items-center gap-2">
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                <Button
                  key={page}
                  variant={currentPage === page ? "default" : "outline"}
                  onClick={() => setCurrentPage(page)}
                  className={`w-10 h-10 p-0 ${
                    currentPage === page
                      ? "bg-blue-600 text-white"
                      : "border-slate-300 text-slate-700 hover:bg-slate-100"
                  }`}
                >
                  {page}
                </Button>
              ))}
            </div>
            
            <Button
              variant="outline"
              onClick={handleNextPage}
              disabled={currentPage === totalPages}
              className="border-slate-300 text-slate-700 hover:bg-slate-100 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Next
              <ChevronRight className="w-4 h-4 ml-2" />
            </Button>
          </div>
        </>
      )}
    </div>
  );
}
