import React, { useState, useEffect } from "react";
import { Button } from "./ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "./ui/table";
import { Badge } from "./ui/badge";
import { Eye, ChevronLeft, ChevronRight, ArrowLeft, Loader2 } from "lucide-react";
import { toast } from "sonner";

interface Transcript {
  id: string;
  created: string;
  duration: string;
  status: "unknown" | "answered" | "declined";
  quality: "low" | "medium" | "high";
  features: ("Recording" | "Transcript" | "Sentiment" | "Intent")[];
  audioUrl?: string;
  rawData?: any;
}

interface TranscriptsViewProps {
  onViewDetails: (transcript: Transcript) => void;
  onBack?: () => void;
}

export function TranscriptsView({ onViewDetails, onBack }: TranscriptsViewProps) {
  const [currentPage, setCurrentPage] = useState(1);
  const [isLoading, setIsLoading] = useState(true);
  const [transcripts, setTranscripts] = useState<Transcript[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const itemsPerPage = 10;

  useEffect(() => {
    fetchTranscripts();
  }, [currentPage]);

  const fetchTranscripts = async () => {
    setIsLoading(true);
    try {
      const offset = (currentPage - 1) * itemsPerPage;
      const response = await fetch(
        `https://voice-ai-accelerator-844712207023.us-central1.run.app/v1/transcripts/?limit=${itemsPerPage}&offset=${offset}`,
        {
          headers: {
            'accept': 'application/json'
          }
        }
      );

      if (!response.ok) {
        throw new Error(`Failed to fetch transcripts: ${response.status}`);
      }

      const response_data = await response.json();
      console.log("Fetched transcripts:", response_data);

      // Transform API data to match our Transcript interface
      const transformedTranscripts = (response_data.data || []).map((item: any) => {
        // Calculate duration from transcript or use default
        const duration = item.duration || '0:00';
        
        return {
          id: item.id || 'N/A',
          created: item.created || new Date().toISOString(),
          duration: duration,
          status: item.status || 'answered',
          quality: item.quality || 'medium',
          features: ['Recording', 'Transcript'],
          audioUrl: item.recording_uri,
          rawData: item
        };
      });

      setTranscripts(transformedTranscripts);
      setTotalCount(response_data.count || transformedTranscripts.length);
    } catch (err) {
      console.error("Error fetching transcripts:", err);
      toast.error("Failed to load transcripts", {
        description: "Please try again or contact support.",
        duration: 4000,
      });
      setTranscripts([]);
    } finally {
      setIsLoading(false);
    }
  };

  const getStatusBadgeStyle = (status: string) => {
    switch (status) {
      case "answered": return { backgroundColor: '#dcfce7', color: '#166534', borderColor: '#bbf7d0', fontSize: '0.6rem' };
      case "declined": return { backgroundColor: '#fecaca', color: '#991b1b', borderColor: '#fca5a5', fontSize: '0.6rem' };
      case "unknown": return { backgroundColor: '#f1f5f9', color: '#475569', borderColor: '#cbd5e1', fontSize: '0.6rem' };
      default: return { backgroundColor: '#f1f5f9', color: '#475569', borderColor: '#cbd5e1', fontSize: '0.6rem' };
    }
  };

  const getQualityBadgeStyle = (quality: string) => {
    switch (quality) {
      case "high": return { backgroundColor: '#dcfce7', color: '#166534', borderColor: '#bbf7d0', fontSize: '0.6rem' };
      case "medium": return { backgroundColor: '#fef3c7', color: '#92400e', borderColor: '#fde68a', fontSize: '0.6rem' };
      case "low": return { backgroundColor: '#fecaca', color: '#991b1b', borderColor: '#fca5a5', fontSize: '0.6rem' };
      default: return { backgroundColor: '#f1f5f9', color: '#475569', borderColor: '#cbd5e1', fontSize: '0.6rem' };
    }
  };

  const formatDuration = (duration: string) => {
    const [minutes, seconds] = duration.split(':');
    return `${minutes} mins ${seconds} secs`;
  };

  const parseDateTime = (timestamp: string) => {
    const dateObj = new Date(timestamp);
    const date = dateObj.toISOString().split("T")[0];
    const time = dateObj.toISOString().split("T")[1].split(".")[0];
    return `${date} ${time}`;
  }

  // Pagination logic
  const totalPages = Math.ceil(totalCount / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = Math.min(startIndex + itemsPerPage, totalCount);
  const currentTranscripts = transcripts;

  const goToPage = (page: number) => {
    setCurrentPage(page);
  };

  const goToPreviousPage = () => {
    setCurrentPage(prev => Math.max(prev - 1, 1));
  };

  const goToNextPage = () => {
    setCurrentPage(prev => Math.min(prev + 1, totalPages));
  };



  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <Loader2 className="w-8 h-8 animate-spin text-slate-600" />
        <span className="ml-3 text-slate-600">Loading transcripts...</span>
      </div>
    );
  }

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
        <div className="text-sm text-slate-600">
          Total: {totalCount} transcripts | Page {currentPage} of {totalPages}
        </div>
      </div>

      <div className="bg-white rounded-lg border border-slate-200 overflow-hidden" style={{ marginTop: '2%' }}>
        {transcripts.length === 0 ? (
          <div className="p-8 text-center text-slate-500">
            No transcripts found.
          </div>
        ) : (
          <Table>
          <TableHeader>
            <TableRow className="border-b border-slate-200">
              <TableHead className="w-28 px-6 py-4 text-left font-semibold text-slate-700">ID</TableHead>
              <TableHead className="w-44 px-6 py-4 text-left font-semibold text-slate-700">Created</TableHead>
              <TableHead className="w-28 px-6 py-4 text-left font-semibold text-slate-700">Duration</TableHead>
              <TableHead className="w-32 px-6 py-4 text-left font-semibold text-slate-700">Status</TableHead>
              <TableHead className="w-32 px-6 py-4 text-left font-semibold text-slate-700">Quality</TableHead>
              <TableHead className="w-52 px-6 py-4 text-left font-semibold text-slate-700">Features</TableHead>
              <TableHead className="w-36 px-6 py-4 text-left font-semibold text-slate-700">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {currentTranscripts.map((transcript) => (
              <TableRow key={transcript.id} className="hover:bg-slate-50 border-b border-slate-100 h-40" style={{ height: '50px' }}>
                  <TableCell className="px-6 py-8 font-medium text-slate-900">{transcript.id}</TableCell>
                  <TableCell className="px-6 py-8 text-slate-700">{parseDateTime(transcript.created)}</TableCell>
                  <TableCell className="px-6 py-8 text-slate-700 font-medium">{formatDuration(transcript.duration)}</TableCell>
                  <TableCell className="px-6 py-8">
                    <div 
                      className="inline-flex items-center px-3 py-1.5 rounded-full font-medium border"
                      style={getStatusBadgeStyle(transcript.status)}
                    >
                      {transcript.status.toUpperCase()}
                    </div>
                  </TableCell>
                  <TableCell className="px-6 py-8">
                    <div 
                      className="inline-flex items-center px-3 py-1.5 rounded-full font-medium border"
                      style={getQualityBadgeStyle(transcript.quality)}
                    >
                      {transcript.quality.toUpperCase()}
                    </div>
                  </TableCell>
                  <TableCell className="px-6 py-8">
                    <div className="flex flex-wrap gap-2 p-1">
                      {transcript.features.map((feature) => (
                        <Badge 
                          key={feature} 
                          variant="outline" 
                          className="text-xs border-slate-300 px-3 py-1.5 bg-slate-50 mx-1 my-0.5"
                        >
                          {feature}
                        </Badge>
                      ))}
                    </div>
                  </TableCell>
                  <TableCell className="px-6 py-8">
                    <div className="flex space-x-2">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => onViewDetails(transcript)}
                        className="border-slate-300 hover:bg-slate-100 px-3 py-2"
                        title="View Details"
                      >
                        <Eye className="w-4 h-4" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
            ))}
          </TableBody>
        </Table>
        )}
      </div>

      {/* Pagination Controls */}
      {transcripts.length > 0 && (
        <div className="flex items-center justify-between px-2" style={{marginTop: '1em'}}>
          <div className="text-sm text-slate-600">
            Showing {startIndex + 1} to {endIndex} of {totalCount} entries
          </div>
        
        <div className="flex items-center space-x-2">
          <Button
            variant="outline"
            size="sm"
            onClick={goToPreviousPage}
            disabled={currentPage === 1}
            className="border-slate-300 hover:bg-slate-100"
          >
            <ChevronLeft className="w-4 h-4" />
            Previous
          </Button>
          
          <div className="flex items-center space-x-1">
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
              <Button
                key={page}
                variant={currentPage === page ? "default" : "outline"}
                size="sm"
                onClick={() => goToPage(page)}
                className={`w-8 h-8 p-0 ${
                  currentPage === page 
                    ? "bg-slate-900 text-white" 
                    : "border-slate-300 hover:bg-slate-100"
                }`}
              >
                {page}
              </Button>
            ))}
          </div>
          
          <Button
            variant="outline"
            size="sm"
            onClick={goToNextPage}
            disabled={currentPage === totalPages}
            className="border-slate-300 hover:bg-slate-100"
          >
            Next
            <ChevronRight className="w-4 h-4" />
          </Button>
        </div>
        </div>
      )}
    </div>
  );
}