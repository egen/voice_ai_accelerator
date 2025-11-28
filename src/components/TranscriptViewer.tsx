import { useState, useEffect } from "react";
import { Button } from "./ui/button";
import { Textarea } from "./ui/textarea";
import { ArrowLeft, Volume2, Download, Loader2, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { SimpleDialog } from "./SimpleDialog";

interface Transcript {
  id: string;
  created: string;
  duration: string;
  status: "unknown" | "answered" | "declined";
  quality: "low" | "medium" | "high";
  features: ("Recording" | "Transcript")[];
  audioUrl?: string;
  rawData?: any;
}

interface TranscriptViewerProps {
  transcript: Transcript;
  onBack: () => void;
}

export function TranscriptViewer({ transcript, onBack }: TranscriptViewerProps) {
  const [activeTab, setActiveTab] = useState<"details" | "json">("details");
  const [isLoading, setIsLoading] = useState(true);
  const [isDeleting, setIsDeleting] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [transcriptData, setTranscriptData] = useState<any>(null);

  useEffect(() => {
    fetchTranscriptDetails();
  }, [transcript.id]);

  const fetchTranscriptDetails = async () => {
    setIsLoading(true);
    try {
      const response = await fetch(
        `https://voice-ai-accelerator-844712207023.us-central1.run.app/v1/transcripts/${transcript.id}`,
        {
          headers: {
            'accept': 'application/json'
          }
        }
      );

      if (!response.ok) {
        throw new Error(`Failed to fetch transcript details: ${response.status}`);
      }

      const response_data = await response.json();
      console.log("Fetched transcript details:", response_data);
      // API returns the transcript object directly or in a data wrapper
      setTranscriptData(response_data.data || response_data);
    } catch (err) {
      console.error("Error fetching transcript details:", err);
      toast.error("Failed to load transcript details", {
        description: "Please try again or contact support.",
        duration: 4000,
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleDelete = async () => {
    setIsDeleting(true);
    try {
      const response = await fetch(
        `https://voice-ai-accelerator-844712207023.us-central1.run.app/v1/transcripts/${transcript.id}`,
        {
          method: 'DELETE',
          headers: {
            'accept': 'application/json'
          }
        }
      );

      if (response.ok) {
        toast.success("Transcript deleted successfully!", {
          description: `${transcript.id} has been removed.`,
          duration: 3000,
        });
        
        setTimeout(() => {
          onBack();
        }, 1000);
      } else {
        const errorText = await response.text();
        console.error("Failed to delete transcript:", errorText);
        toast.error("Failed to delete transcript", {
          description: "Please try again or contact support.",
          duration: 4000,
        });
      }
    } catch (err) {
      console.error("Error deleting transcript:", err);
      toast.error("An error occurred while deleting", {
        description: "Please check your connection and try again.",
        duration: 4000,
      });
    } finally {
      setIsDeleting(false);
      setShowDeleteDialog(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "answered": return "text-green-600";
      case "declined": return "text-red-600";
      case "unknown": return "text-gray-600";
      default: return "text-gray-600";
    }
  };

  const getQualityColor = (quality: string) => {
    switch (quality) {
      case "high": return "text-green-600";
      case "medium": return "text-yellow-600";
      case "low": return "text-red-600";
      default: return "text-gray-600";
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <Loader2 className="w-8 h-8 animate-spin text-slate-600" />
        <span className="ml-3 text-slate-600">Loading transcript details...</span>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between" style={{marginBottom: '1em'}}>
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
        <Button
          variant="outline"
          onClick={() => setShowDeleteDialog(true)}
          className="border-red-300 text-red-600 hover:bg-red-50 hover:text-red-700"
          disabled={isDeleting}
        >
          <Trash2 className="w-4 h-4 mr-2" />
          Delete Transcript
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column - Transcript Details */}
        <div className="lg:col-span-2 space-y-6">
          {/* Transcript Information */}
          <div className="bg-white rounded-lg border border-slate-200 p-6" style={{marginBottom: '1.5em'}}>
            <h3 className="text-lg font-medium text-slate-800 mb-4">Transcript Details</h3>
            <div className="grid grid-cols-2 gap-4 [&>*]:min-w-0">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Transcript ID
                </label>
                <div className="text-sm text-slate-900 font-mono bg-slate-50 p-2 rounded break-all whitespace-pre-wrap" style={{width: 'fit-content'}}>
                  {transcript.id}
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Created At
                </label>
                <div className="text-sm text-slate-900">
                  {transcript.created}
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Duration
                </label>
                <div className="text-sm text-slate-900">
                  {transcript.duration}
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Status
                </label>
                <div className={`text-sm font-medium ${getStatusColor(transcript.status)}`}>
                  {transcript.status.charAt(0).toUpperCase() + transcript.status.slice(1)}
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Quality
                </label>
                <div className={`text-sm font-medium ${getQualityColor(transcript.quality)}`}>
                  {transcript.quality.charAt(0).toUpperCase() + transcript.quality.slice(1)}
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Spec ID
                </label>
                <div className="text-sm text-slate-900 font-mono bg-slate-50 p-2 rounded break-all whitespace-pre-wrap">
                  {typeof (transcriptData?.spec || transcript.rawData?.spec) === "object"
                    ? JSON.stringify(transcriptData?.spec || transcript.rawData?.spec, null, 2)
                    : (transcriptData?.spec || transcript.rawData?.spec || "N/A")}
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Message ID
                </label>
                <div className="text-sm text-slate-900 font-mono bg-slate-50 p-2 rounded">
                  {transcriptData?.msg_id || transcript.rawData?.msg_id || 'N/A'}
                </div>
              </div>
            </div>
          </div>

          {/* Call Recording */}
          <div className="bg-white rounded-lg border border-slate-200 p-6" style={{marginBottom: '1.5em'}}>
            <h3 className="text-lg font-medium text-slate-800 mb-4">Call Recording</h3>
            <div className="space-y-4">
              <div className="flex items-center space-x-4">
                <div className="flex-1">
                  {(transcriptData?.recording_uri || transcript.audioUrl) ? (
                    <audio 
                      controls 
                      className="w-full h-12"
                      src={transcriptData?.recording_uri || transcript.audioUrl}
                    >
                      Your browser does not support the audio element.
                    </audio>
                  ) : (
                    <div className="text-sm text-slate-500 p-2 bg-slate-50 rounded">
                      No recording available
                    </div>
                  )}
                </div>
                <div className="flex space-x-2" style={{gap: '7px'}}>
                  <Button
                    size="sm"
                    variant="outline"
                    className="border-slate-300 hover:bg-slate-100"
                    title="Volume Control"
                  >
                    <Volume2 className="w-4 h-4" />
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    className="border-slate-300 hover:bg-slate-100"
                    title="Download Recording"
                  >
                    <Download className="w-4 h-4" />
                  </Button>
                </div>
              </div>
              <div className="text-xs text-slate-500">
                File: {transcript.audioUrl || "No audio file available"}
              </div>
            </div>
          </div>

          {/* Data View Tabs */}
          <div className="bg-white rounded-lg border border-slate-200" style={{marginBottom: '1.5em'}}>
            <div className="border-b border-slate-200">
              <nav className="flex space-x-8 p-3">
                <button
                  onClick={() => setActiveTab("details")}
                  className={`py-4 px-1 border-b-2 font-medium text-sm ${
                    activeTab === "details"
                      ? "border-slate-900 text-slate-900"
                      : "border-transparent text-slate-500 hover:text-slate-700 hover:border-slate-300"
                  }`}
                >
                  Transcript Content
                </button>
                <button
                  onClick={() => setActiveTab("json")}
                  className={`py-4 px-1 border-b-2 font-medium text-sm ${
                    activeTab === "json"
                      ? "border-slate-900 text-slate-900"
                      : "border-transparent text-slate-500 hover:text-slate-700 hover:border-slate-300"
                  }`}
                >
                  Raw JSON Data
                </button>
              </nav>
            </div>

            <div className="p-6">
              {activeTab === "details" ? (
                <div className="space-y-4">
                  <h4 className="font-medium text-slate-800">Conversation Transcript</h4>
                  <Textarea
                    value={transcriptData?.transcript || transcript.rawData?.transcript || "No transcript available"}
                    readOnly
                    className="min-h-[200px] font-mono text-sm"
                  />
                  {transcriptData?.diarisation && (
                    <div className="mt-4">
                      <h4 className="font-medium text-slate-800 mb-2">Diarisation</h4>
                      <Textarea
                        value={transcriptData.diarisation}
                        readOnly
                        className="min-h-[150px] font-mono text-sm"
                      />
                    </div>
                  )}
                  <div className="grid grid-cols-2 gap-4 pt-4 border-t border-slate-200">
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-1">
                        Caller Information
                      </label>
                      <div className="text-sm text-slate-600">
                        Phone: {transcript.rawData?.caller?.phone || "Unknown"}<br/>
                        Location: {transcript.rawData?.caller?.location || "Unknown"}
                      </div>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-1">
                        Analysis
                      </label>
                      <div className="text-sm text-slate-600">
                        Sentiment: {transcript.rawData?.sentiment || "Unknown"}<br/>
                        Confidence: {transcript.rawData?.confidence ? `${(transcript.rawData.confidence * 100).toFixed(1)}%` : "Unknown"}
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                  <h4 className="font-medium text-slate-800">Raw JSON Data</h4>
                  <Textarea
                    value={JSON.stringify(transcriptData || transcript.rawData, null, 2)}
                    readOnly
                    className="min-h-[400px] font-mono text-sm"
                    style={{minHeight: '200px'}}
                  />
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Right Column - Quick Info */}
        <div className="lg:col-span-1 space-y-6">
          <div className="bg-white rounded-lg border border-slate-200 p-4" style={{marginBottom: '1.5em'}}>
            <h4 className="font-medium text-slate-800 mb-3">Quick Information</h4>
            <div className="space-y-3 text-sm" style={{rowGap: '7px', marginTop: '1em'}}>
              <div className="flex justify-between">
                <span className="text-slate-600">ID:</span>
                <span className="font-mono text-slate-900">{transcript.id}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-600">Duration:</span>
                <span className="text-slate-900">{transcript.duration}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-600">Status:</span>
                <span className={`font-medium ${getStatusColor(transcript.status)}`}>
                  {transcript.status}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-600">Quality:</span>
                <span className={`font-medium ${getQualityColor(transcript.quality)}`}>
                  {transcript.quality}
                </span>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg border border-slate-200 p-4" style={{marginBottom: '1.5em'}}>
            <h4 className="font-medium text-slate-800 mb-3">Available Features</h4>
            <div className="space-y-2" style={{rowGap: '7px', marginTop: '1em'}}>
              {transcript.features.map((feature) => (
                <div key={feature} className="flex items-center space-x-2">
                  <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                  <span className="text-sm text-slate-700">{feature}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white rounded-lg border border-slate-200 p-4" style={{marginBottom: '1.5em'}}>
            <h4 className="font-medium text-slate-800 mb-3">Actions</h4>
            <div className="space-y-2" style={{rowGap: '7px', marginTop: '1em'}}>
              <Button 
                variant="outline" 
                size="sm" 
                className="w-full justify-start border-slate-300"
              >
                <Download className="w-4 h-4 mr-2" />
                Export Transcript
              </Button>
              <Button 
                variant="outline" 
                size="sm" 
                className="w-full justify-start border-slate-300"
              >
                <Download className="w-4 h-4 mr-2" />
                Download Audio
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Delete Confirmation Dialog */}
      <SimpleDialog open={showDeleteDialog} onClose={() => setShowDeleteDialog(false)}>
        <h2 style={{ fontSize: "1.5rem", fontWeight: "bold", marginBottom: "1rem" }}>
          Are you sure you want to delete this transcript?
        </h2>
        <p style={{ marginBottom: "1.5rem", color: "#64748b" }}>
          This will permanently delete transcript <strong>{transcript.id}</strong>.
          This action cannot be undone.
        </p>
        <div style={{ display: "flex", gap: "0.75rem", justifyContent: "flex-end" }}>
          <Button
            variant="outline"
            onClick={() => setShowDeleteDialog(false)}
            disabled={isDeleting}
            className="border-slate-300 text-slate-700 hover:bg-slate-100"
          >
            Cancel
          </Button>
          <Button
            onClick={handleDelete}
            disabled={isDeleting}
            className="bg-red-600 hover:bg-red-700 text-white"
            style={{
              backgroundColor: '#dc2626',
              color: 'white',
              border: '2px solid #b91c1c',
              fontWeight: 'bold',
              borderRadius: '6px',
              cursor: 'pointer'
            }}
          >
            {isDeleting ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Deleting...
              </>
            ) : (
              <>
                <Trash2 className="w-4 h-4 mr-2" />
                Delete
              </>
            )}
          </Button>
        </div>
      </SimpleDialog>
    </div>
  );
}