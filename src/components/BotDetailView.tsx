import { useState, useEffect } from "react";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Textarea } from "./ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import { ArrowLeft, Edit, X, Check, Loader2, Trash2 } from "lucide-react";
import { Switch } from "./ui/switch";
import { toast } from "sonner";
import { SimpleDialog } from "./SimpleDialog";

interface VoicemailLLM {
  type_id: string;
  voice_id: string;
  prompt: string;
  temperature: number;
  model: string;
  functions: string[];
}

interface HumanLLM {
  type_id: string;
  voice_id: string;
  prompt: string;
  temperature: number;
  model: string;
  functions: string[];
}

interface VadParams {
  confidence: number;
  min_volume: number;
  start_secs: number;
  stop_secs: number;
}

interface DailySettings {
  audio_in_enabled: boolean;
  audio_out_enabled: boolean;
  camera_out_enabled: boolean;
  vad_params: VadParams;
  display_name: string;
  video: boolean;
  sip_mode: string;
  num_endpoints: number;
}

interface BotSpec {
  voicemail_llm: VoicemailLLM | null;
  human_llm: HumanLLM;
  daily_settings: DailySettings;
  created: string;
  record_audio: boolean;
}

interface Bot {
  id: string;
  name: string;
  status: string;
  industry: string;
  model: string;
}

interface BotDetailViewProps {
  bot: Bot;
  onBack: () => void;
  onUpdate?: () => void;
}

export function BotDetailView({ bot, onBack, onUpdate }: BotDetailViewProps) {
  const [isEditMode, setIsEditMode] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [specData, setSpecData] = useState<BotSpec | null>(null);
  const [formData, setFormData] = useState<BotSpec | null>(null);

  useEffect(() => {
    const fetchBotDetails = async () => {
      setIsLoading(true);
      try {
        const res = await fetch(
          `https://voice-ai-accelerator-844712207023.us-central1.run.app/v1/specs/${bot.id}`
        );
        
        if (!res.ok) {
          throw new Error(`Failed to fetch bot details: ${res.status}`);
        }
        
        const response = await res.json();
        console.log("Fetched bot spec:", response);
        
        // The API returns the spec data wrapped in a 'data' property
        const data = response.data || response;
        
        if (data && data.daily_settings && data.human_llm) {
          setSpecData(data);
          setFormData(data);
        } else {
          console.error("Invalid spec data structure:", response);
          alert("Failed to load bot details. Invalid data structure.");
        }
      } catch (err) {
        console.error("Error fetching bot details:", err);
        alert("Failed to load bot details. Please try again.");
      } finally {
        setIsLoading(false);
      }
    };

    fetchBotDetails();
  }, [bot.id]);

  const handleInputChange = (section: string, field: string, value: any) => {
    if (!formData) return;
    
    setFormData(prev => {
      if (!prev) return prev;
      
      if (section === 'root') {
        return {
          ...prev,
          [field]: value
        };
      }
      
      if (section === 'vad_params') {
        return {
          ...prev,
          daily_settings: {
            ...prev.daily_settings,
            vad_params: {
              ...prev.daily_settings.vad_params,
              [field]: value
            }
          }
        };
      }
      
      return {
        ...prev,
        [section]: {
          ...(prev as any)[section],
          [field]: value
        }
      };
    });
  };

  const handleFunctionsChange = (section: 'voicemail_llm' | 'human_llm', value: string) => {
    if (!formData) return;
    const functions = value.split(',').map(f => f.trim()).filter(f => f);
    setFormData(prev => {
      if (!prev) return prev;
      return {
        ...prev,
        [section]: prev[section] ? {
          ...prev[section],
          functions
        } : null
      };
    });
  };

  const handleEdit = () => {
    setIsEditMode(true);
  };

  const handleCancel = () => {
    setFormData(specData);
    setIsEditMode(false);
  };

  const handleUpdate = async () => {
    if (!formData) return;
    
    setIsSaving(true);
    try {
      const res = await fetch(
        `https://voice-ai-accelerator-844712207023.us-central1.run.app/v1/specs/${bot.id}`,
        {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            'accept': 'application/json'
          },
          body: JSON.stringify(formData)
        }
      );
      
      if (res.ok) {
        const response = await res.json();
        console.log("Update response:", response);
        
        // The API returns the updated spec data wrapped in a 'data' property
        const updatedData = response.data || response;
        
        setSpecData(updatedData);
        setFormData(updatedData);
        setIsEditMode(false);
        
        toast.success("Bot configuration updated successfully!", {
          description: `${formData?.daily_settings?.display_name || 'Bot'} has been updated.`,
          duration: 3000,
        });
        
        if (onUpdate) {
          onUpdate();
        }
      } else {
        const errorText = await res.text();
        console.error("Failed to update bot spec:", errorText);
        toast.error("Failed to update bot configuration", {
          description: "Please try again or contact support.",
          duration: 4000,
        });
      }
    } catch (err) {
      console.error("Error updating bot spec:", err);
      toast.error("An error occurred while updating", {
        description: "Please check your connection and try again.",
        duration: 4000,
      });
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async () => {
    setIsDeleting(true);
    try {
      const res = await fetch(
        `https://voice-ai-accelerator-844712207023.us-central1.run.app/v1/specs/${bot.id}`,
        {
          method: 'DELETE',
          headers: {
            'accept': '*/*'
          }
        }
      );
      
      if (res.ok) {
        toast.success("Bot deleted successfully!", {
          description: `${formData?.daily_settings?.display_name || 'Bot'} has been removed.`,
          duration: 3000,
        });
        
        // Wait a moment for the toast to show, then navigate back
        setTimeout(() => {
          onBack();
        }, 1000);
      } else {
        const errorText = await res.text();
        console.error("Failed to delete bot spec:", errorText);
        toast.error("Failed to delete bot", {
          description: "Please try again or contact support.",
          duration: 4000,
        });
      }
    } catch (err) {
      console.error("Error deleting bot spec:", err);
      toast.error("An error occurred while deleting", {
        description: "Please check your connection and try again.",
        duration: 4000,
      });
    } finally {
      setIsDeleting(false);
      setShowDeleteDialog(false);
    }
  };

  if (isLoading || !formData || !formData.daily_settings || !formData.human_llm) {
    return (
      <div className="flex items-center justify-center h-screen">
        <Loader2 className="w-8 h-8 animate-spin text-slate-600" />
        <span className="ml-3 text-slate-600">Loading bot details...</span>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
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

        {/* Action Buttons */}
        {!isEditMode && (
          <div className="flex items-center space-x-2" style={{gap: '10px'}}>
            <Button
              variant="outline"
              onClick={() => setShowDeleteDialog(true)}
              className="border-red-300 text-red-600 hover:bg-red-50 hover:text-red-700"
              disabled={isDeleting}
            >
              <Trash2 className="w-4 h-4 mr-2" />
              Delete
            </Button>
            <Button
              onClick={handleEdit}
              className="bg-slate-900 hover:bg-slate-800 text-white"
            >
              <Edit className="w-4 h-4 mr-2" />
              Edit
            </Button>
          </div>
        )}
      </div>

      <div style={{ marginTop: '2%' }}/>

      {/* Bot Details Form */}
      <div className="bg-white rounded-lg border border-slate-200 p-6">
        <h2 className="text-2xl font-bold text-slate-900 mb-4">{formData.daily_settings?.display_name || 'Bot Details'}</h2>
        
        {/* Daily Settings */}
        <div style={{marginTop: '2em'}}>
          <h3 className="text-lg font-medium text-slate-800 mb-4">Daily Settings</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div style={{display: 'grid', rowGap: '7px'}}>
              <label className="block text-sm font-medium text-slate-700 mb-2">Display Name</label>
              <Input
                value={formData.daily_settings.display_name}
                onChange={(e) => handleInputChange('daily_settings', 'display_name', e.target.value)}
                disabled={!isEditMode}
                className="border-slate-300"
              />
            </div>
            
            <div style={{display: 'grid', rowGap: '7px'}}>
              <label className="block text-sm font-medium text-slate-700 mb-2">SIP Mode</label>
              <Select
                value={formData.daily_settings.sip_mode}
                onValueChange={(value: string) => handleInputChange('daily_settings', 'sip_mode', value)}
                disabled={!isEditMode}
              >
                <SelectTrigger className="border-slate-300">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="dial-in">Dial-in</SelectItem>
                  <SelectItem value="dial-out">Dial-out</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div style={{display: 'grid', rowGap: '7px'}}>
              <label className="block text-sm font-medium text-slate-700 mb-2">Number of Endpoints</label>
              <Input
                type="number"
                value={formData.daily_settings.num_endpoints}
                onChange={(e) => handleInputChange('daily_settings', 'num_endpoints', parseInt(e.target.value) || 1)}
                disabled={!isEditMode}
                className="border-slate-300"
              />
            </div>

            <div className="space-y-4 border border-slate-200 rounded-md p-4 bg-slate-50 mb-4">
              <div className="flex items-center" style={{ gap: '7px'}}>
                <input
                  type="checkbox"
                  id="audio-in"
                  checked={formData.daily_settings.audio_in_enabled}
                  onChange={(e) => handleInputChange('daily_settings', 'audio_in_enabled', e.target.checked)}
                  disabled={!isEditMode}
                  className="w-4 h-4 text-blue-600 bg-white border-gray-300 rounded focus:ring-blue-500 focus:ring-2 cursor-pointer disabled:cursor-not-allowed disabled:opacity-50"
                />
                <label htmlFor="audio-in" className="text-sm font-medium text-slate-700 cursor-pointer">
                  Audio In Enabled
                </label>
              </div>
              <div className="flex items-center" style={{ gap: '7px'}}>
                <input
                  type="checkbox"
                  id="audio-out"
                  checked={formData.daily_settings.audio_out_enabled}
                  onChange={(e) => handleInputChange('daily_settings', 'audio_out_enabled', e.target.checked)}
                  disabled={!isEditMode}
                  className="w-4 h-4 text-blue-600 bg-white border-gray-300 rounded focus:ring-blue-500 focus:ring-2 cursor-pointer disabled:cursor-not-allowed disabled:opacity-50"
                />
                <label htmlFor="audio-out" className="text-sm font-medium text-slate-700 cursor-pointer">
                  Audio Out Enabled
                </label>
              </div>
              <div className="flex items-center" style={{ gap: '7px'}}>
                <input
                  type="checkbox"
                  id="camera-out"
                  checked={formData.daily_settings.camera_out_enabled}
                  onChange={(e) => handleInputChange('daily_settings', 'camera_out_enabled', e.target.checked)}
                  disabled={!isEditMode}
                  className="w-4 h-4 text-blue-600 bg-white border-gray-300 rounded focus:ring-blue-500 focus:ring-2 cursor-pointer disabled:cursor-not-allowed disabled:opacity-50"
                />
                <label htmlFor="camera-out" className="text-sm font-medium text-slate-700 cursor-pointer">
                  Camera Out Enabled
                </label>
              </div>
              <div className="flex items-center" style={{ gap: '7px'}}>
                <input
                  type="checkbox"
                  id="video"
                  checked={formData.daily_settings.video}
                  onChange={(e) => handleInputChange('daily_settings', 'video', e.target.checked)}
                  disabled={!isEditMode}
                  className="w-4 h-4 text-blue-600 bg-white border-gray-300 rounded focus:ring-blue-500 focus:ring-2 cursor-pointer disabled:cursor-not-allowed disabled:opacity-50"
                />
                <label htmlFor="video" className="text-sm font-medium text-slate-700 cursor-pointer">
                  Video Enabled
                </label>
              </div>
            </div>
          </div>

          {/* VAD Parameters */}
          <div style={{marginTop: '15px'}}>
            <h4 className="text-md font-medium text-slate-800 mb-4">Voice Activity Detection (VAD) Parameters</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Confidence ({formData.daily_settings.vad_params.confidence})</label>
                <Input
                  type="range"
                  min="0"
                  max="1"
                  step="0.1"
                  value={formData.daily_settings.vad_params.confidence}
                  onChange={(e) => handleInputChange('vad_params', 'confidence', parseFloat(e.target.value))}
                  disabled={!isEditMode}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Min Volume ({formData.daily_settings.vad_params.min_volume})</label>
                <Input
                  type="range"
                  min="0"
                  max="1"
                  step="0.1"
                  value={formData.daily_settings.vad_params.min_volume}
                  onChange={(e) => handleInputChange('vad_params', 'min_volume', parseFloat(e.target.value))}
                  disabled={!isEditMode}
                />
              </div>
              <div style={{display: 'grid', rowGap: '7px'}}>
                <label className="block text-sm font-medium text-slate-700 mb-2">Start Secs ({formData.daily_settings.vad_params.start_secs})</label>
                <Input
                  type="number"
                  step="0.1"
                  value={formData.daily_settings.vad_params.start_secs}
                  onChange={(e) => handleInputChange('vad_params', 'start_secs', parseFloat(e.target.value))}
                  disabled={!isEditMode}
                  className="border-slate-300"
                />
              </div>
              <div style={{display: 'grid', rowGap: '7px'}}>
                <label className="block text-sm font-medium text-slate-700 mb-2">Stop Secs ({formData.daily_settings.vad_params.stop_secs})</label>
                <Input
                  type="number"
                  step="0.1"
                  value={formData.daily_settings.vad_params.stop_secs}
                  onChange={(e) => handleInputChange('vad_params', 'stop_secs', parseFloat(e.target.value))}
                  disabled={!isEditMode}
                  className="border-slate-300"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Human LLM Configuration */}
        <div style={{marginTop: '2em'}}>
          <h3 className="text-lg font-medium text-slate-800 mb-4">Human LLM Configuration</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div style={{display: 'grid', rowGap: '7px'}}>
              <label className="block text-sm font-medium text-slate-700 mb-2">Type ID</label>
              <Input
                value={formData.human_llm.type_id}
                onChange={(e) => handleInputChange('human_llm', 'type_id', e.target.value)}
                disabled={!isEditMode}
                className="border-slate-300"
              />
            </div>
            <div style={{display: 'grid', rowGap: '7px'}}>
              <label className="block text-sm font-medium text-slate-700 mb-2">Voice ID</label>
              <Input
                value={formData.human_llm.voice_id}
                onChange={(e) => handleInputChange('human_llm', 'voice_id', e.target.value)}
                disabled={!isEditMode}
                className="border-slate-300"
              />
            </div>
            <div style={{display: 'grid', rowGap: '7px'}}>
              <label className="block text-sm font-medium text-slate-700 mb-2">Model</label>
              <Input
                value={formData.human_llm.model}
                onChange={(e) => handleInputChange('human_llm', 'model', e.target.value)}
                disabled={!isEditMode}
                className="border-slate-300"
              />
            </div>
            <div style={{display: 'grid', rowGap: '7px'}}>
              <label className="block text-sm font-medium text-slate-700 mb-2">Temperature ({formData.human_llm.temperature})</label>
              <Input
                type="range"
                min="0"
                max="2"
                step="0.1"
                value={formData.human_llm.temperature}
                onChange={(e) => handleInputChange('human_llm', 'temperature', parseFloat(e.target.value))}
                disabled={!isEditMode}
              />
            </div>
            <div className="md:col-span-2" style={{display: 'grid', rowGap: '7px'}}>
              <label className="block text-sm font-medium text-slate-700 mb-2">Functions (comma-separated)</label>
              <Input
                value={formData.human_llm.functions.join(', ')}
                onChange={(e) => handleFunctionsChange('human_llm', e.target.value)}
                disabled={!isEditMode}
                className="border-slate-300"
                placeholder="terminate_call, schedule_call"
              />
            </div>
            <div className="md:col-span-2" style={{display: 'grid', rowGap: '7px'}}>
              <label className="block text-sm font-medium text-slate-700 mb-2">Prompt</label>
              <Textarea
                value={formData.human_llm.prompt}
                onChange={(e) => handleInputChange('human_llm', 'prompt', e.target.value)}
                disabled={!isEditMode}
                className="border-slate-300"
                rows={8}
              />
            </div>
          </div>
        </div>

        {/* Voicemail LLM Configuration */}
        {formData.voicemail_llm && (
          <div style={{marginTop: '2em'}}>
            <h3 className="text-lg font-medium text-slate-800 mb-4">Voicemail LLM Configuration</h3>
            <div className="grid grid-cols-1 md:grid-cols-2" style={{gap: '7px'}}>
              <div style={{display: 'grid', gap: '7px'}}>
                <label className="block text-sm font-medium text-slate-700 mb-2">Type ID</label>
                <Input
                  value={formData.voicemail_llm.type_id}
                  onChange={(e) => handleInputChange('voicemail_llm', 'type_id', e.target.value)}
                  disabled={!isEditMode}
                  className="border-slate-300"
                />
              </div>
              <div style={{display: 'grid', gap: '7px'}}>
                <label className="block text-sm font-medium text-slate-700 mb-2">Voice ID</label>
                <Input
                  value={formData.voicemail_llm.voice_id}
                  onChange={(e) => handleInputChange('voicemail_llm', 'voice_id', e.target.value)}
                  disabled={!isEditMode}
                  className="border-slate-300"
                />
              </div>
              <div style={{display: 'grid', gap: '7px'}}>
                <label className="block text-sm font-medium text-slate-700 mb-2">Model</label>
                <Input
                  value={formData.voicemail_llm.model}
                  onChange={(e) => handleInputChange('voicemail_llm', 'model', e.target.value)}
                  disabled={!isEditMode}
                  className="border-slate-300"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Temperature ({formData.voicemail_llm.temperature})</label>
                <Input
                  type="range"
                  min="0"
                  max="2"
                  step="0.1"
                  value={formData.voicemail_llm.temperature}
                  onChange={(e) => handleInputChange('voicemail_llm', 'temperature', parseFloat(e.target.value))}
                  disabled={!isEditMode}
                />
              </div>
              <div className="md:col-span-2" style={{display: 'grid', gap: '10px'}}>
                <label className="block text-sm font-medium text-slate-700 mb-2">Functions (comma-separated)</label>
                <Input
                  value={formData.voicemail_llm.functions.join(', ')}
                  onChange={(e) => handleFunctionsChange('voicemail_llm', e.target.value)}
                  disabled={!isEditMode}
                  className="border-slate-300"
                />
              </div>
              <div className="md:col-span-2" style={{display: 'grid', gap: '7px'}}>
                <label className="block text-sm font-medium text-slate-700 mb-2">Prompt</label>
                <Textarea
                  value={formData.voicemail_llm.prompt}
                  onChange={(e) => handleInputChange('voicemail_llm', 'prompt', e.target.value)}
                  disabled={!isEditMode}
                  className="border-slate-300"
                  rows={6}
                />
              </div>
            </div>
          </div>
        )}

        {/* Additional Settings */}
        <div style={{marginTop: '2em'}}>
          <h3 className="text-lg font-medium text-slate-800 mb-4">Additional Settings</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="border border-slate-200 rounded-md p-4 bg-slate-50">
              <div className="flex items-center" style={{gap: '7px'}}>
                <input
                  type="checkbox"
                  id="record-audio"
                  checked={formData.record_audio}
                  onChange={(e) => handleInputChange('root', 'record_audio', e.target.checked)}
                  disabled={!isEditMode}
                  className="w-4 h-4 text-blue-600 bg-white border-gray-300 rounded focus:ring-blue-500 focus:ring-2 cursor-pointer disabled:cursor-not-allowed disabled:opacity-50"
                />
                <label htmlFor="record-audio" className="text-sm font-medium text-slate-700 cursor-pointer">
                  Record Audio
                </label>
              </div>
            </div>
            <div style={{display: 'grid', gap: '7px'}}>
              <label className="block text-sm font-medium text-slate-700 mb-2">Created</label>
              <Input
                value={formData.created}
                disabled
                className="border-slate-300 bg-slate-50"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Action Buttons - Only show in edit mode */}
      {isEditMode && (
        <div className="flex mt-5 space-x-3 pt-6 border-t border-slate-200" style={{ marginTop: '2%', justifyContent: 'end' }}>
          <Button
            variant="outline"
            onClick={handleCancel}
            className="border-slate-300 text-slate-700 hover:bg-slate-100"
            disabled={isSaving}
          >
            <X className="w-4 h-4 mr-2" />
            Cancel
          </Button>
          <Button
            onClick={handleUpdate}
            className="bg-slate-900 hover:bg-slate-800 text-white"
            disabled={isSaving}
          >
            {isSaving ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Updating...
              </>
            ) : (
              <>
                <Check className="w-4 h-4 mr-2" />
                Update
              </>
            )}
          </Button>
        </div>
      )}

      {/* Delete Confirmation Dialog */}
      <SimpleDialog open={showDeleteDialog} onClose={() => setShowDeleteDialog(false)}>
        <h2 style={{ fontSize: "1.5rem", fontWeight: "bold", marginBottom: "1rem" }}>
          Are you sure you want to delete this bot?
        </h2>
        <p style={{ marginBottom: "1.5rem", color: "#64748b" }}>
          This will permanently delete <strong>{formData?.daily_settings?.display_name || bot.name}</strong>.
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
            className="bg-red-500 hover:bg-red-700 text-white"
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