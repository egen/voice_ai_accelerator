import { Dialog, DialogContent, DialogHeader, DialogTitle } from "./ui/dialog";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import { Switch } from "./ui/switch";
import { Textarea } from "./ui/textarea";
import { useState, useEffect } from "react";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";

interface CreateBotDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    onSuccess?: () => void;
    initialValues?: {
        industryValue?: string;
        name?: string;
        industry?: string;
        model?: string;
        prompts?: string;
        status?: string;
    };
}

export function CreateBotDialog({ open, onOpenChange, onSuccess, initialValues }: CreateBotDialogProps) {
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [formData, setFormData] = useState({
        botName: "",
        typeId: "llm",
        voiceId: "79a125e8-cd45-4c13-8a67-188112f4dd22",
        model: "gemini-2.0-flash-exp",
        prompt: "",
        temperature: 1.0,
        functions: "end_call",
        sipMode: "dial-in",
        numEndpoints: 1,
        audioInEnabled: true,
        audioOutEnabled: true,
        cameraOutEnabled: false,
        video: false,
        recordAudio: false,
        vadConfidence: 0.5,
        vadMinVolume: 0.1,
        vadStartSecs: 0.2,
        vadStopSecs: 0.6,
        isActive: true
    });

    // Fill form when initialValues change
    useEffect(() => {
        if (open && !initialValues) {
            setFormData({
                botName: "",
                typeId: "llm",
                voiceId: "79a125e8-cd45-4c13-8a67-188112f4dd22",
                model: "gemini-2.0-flash-exp",
                prompt: "",
                temperature: 1.0,
                functions: "end_call",
                sipMode: "dial-in",
                numEndpoints: 1,
                audioInEnabled: true,
                audioOutEnabled: true,
                cameraOutEnabled: false,
                video: false,
                recordAudio: false,
                vadConfidence: 0.5,
                vadMinVolume: 0.1,
                vadStartSecs: 0.2,
                vadStopSecs: 0.6,
                isActive: true
            });
        }
    }, [open, initialValues]);

    const handleSubmit = async () => {
        if (!formData.botName.trim() || !formData.prompt.trim()) {
            toast.error("Please fill in required fields", {
                description: "Bot name and prompt are required.",
                duration: 3000,
            });
            return;
        }

        setIsSubmitting(true);
        try {
            const functionsArray = formData.functions.split(',').map(f => f.trim()).filter(f => f);
            
            const requestBody = {
                id: `bot-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
                data: {
                    voicemail_llm: null,
                    human_llm: {
                        type_id: formData.typeId,
                        voice_id: formData.voiceId,
                        prompt: formData.prompt,
                        temperature: formData.temperature,
                        model: formData.model,
                        functions: functionsArray
                    },
                    daily_settings: {
                        audio_in_enabled: formData.audioInEnabled,
                        audio_out_enabled: formData.audioOutEnabled,
                        camera_out_enabled: formData.cameraOutEnabled,
                        vad_params: {
                            confidence: formData.vadConfidence,
                            min_volume: formData.vadMinVolume,
                            start_secs: formData.vadStartSecs,
                            stop_secs: formData.vadStopSecs
                        },
                        display_name: formData.botName,
                        video: formData.video,
                        sip_mode: formData.sipMode,
                        num_endpoints: formData.numEndpoints
                    },
                    created: new Date().toISOString(),
                    record_audio: formData.recordAudio
                }
            };

            const response = await fetch(
                "https://voice-ai-accelerator-844712207023.us-central1.run.app/v1/specs/",
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                        "accept": "application/json"
                    },
                    body: JSON.stringify(requestBody)
                }
            );

            if (response.ok) {
                toast.success("Bot created successfully!", {
                    description: `${formData.botName} has been created.`,
                    duration: 3000,
                });
                onOpenChange(false);
                if (onSuccess) {
                    onSuccess();
                }
            } else {
                const errorText = await response.text();
                console.error("Failed to create bot:", errorText);
                toast.error("Failed to create bot", {
                    description: "Please try again or contact support.",
                    duration: 4000,
                });
            }
        } catch (err) {
            console.error("Error creating bot:", err);
            toast.error("An error occurred while creating bot", {
                description: "Please check your connection and try again.",
                duration: 4000,
            });
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <>
            <h2 style={{ fontSize: "1.5rem", fontWeight: "bold", marginBottom: "1.5rem", paddingBottom: "1rem", borderBottom: "1px solid #e2e8f0" }}>
                Create New Bot Profile
            </h2>
            <div className="space-y-4 max-h-[50vh] overflow-y-auto px-1">
                <div className="space-y-2">
                    <Label htmlFor="botName">Bot Name / Display Name *</Label>
                    <Input
                        id="botName"
                        value={formData.botName}
                        onChange={(e) => setFormData(prev => ({ ...prev, botName: e.target.value }))}
                        placeholder="Enter bot name"
                        className="border-slate-300 focus:border-slate-500"
                        disabled={isSubmitting}
                    />
                </div>

                <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                        <Label htmlFor="typeId">Type ID</Label>
                        <Input
                            id="typeId"
                            value={formData.typeId}
                            onChange={(e) => setFormData(prev => ({ ...prev, typeId: e.target.value }))}
                            placeholder="llm"
                            className="border-slate-300"
                            disabled={isSubmitting}
                        />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="voiceId">Voice ID</Label>
                        <Input
                            id="voiceId"
                            value={formData.voiceId}
                            onChange={(e) => setFormData(prev => ({ ...prev, voiceId: e.target.value }))}
                            placeholder="Voice ID"
                            className="border-slate-300"
                            disabled={isSubmitting}
                        />
                    </div>
                </div>

                <div className="space-y-2">
                    <Label htmlFor="model">Model</Label>
                    <Select
                        value={formData.model}
                        onValueChange={(value: any) => setFormData(prev => ({ ...prev, model: value }))}
                        disabled={isSubmitting}
                    >
                        <SelectTrigger className="border-slate-300">
                            <SelectValue placeholder="Select Model" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="gemini-2.0-flash-exp">Gemini 2.0 Flash</SelectItem>
                            <SelectItem value="gpt-4o">GPT-4o</SelectItem>
                            <SelectItem value="gpt-4">GPT-4</SelectItem>
                            <SelectItem value="claude-3-opus">Claude 3 Opus</SelectItem>
                        </SelectContent>
                    </Select>
                </div>

                <div className="space-y-2">
                    <Label htmlFor="temperature">Temperature ({formData.temperature})</Label>
                    <Input
                        id="temperature"
                        type="range"
                        min="0"
                        max="2"
                        step="0.1"
                        value={formData.temperature}
                        onChange={(e) => setFormData(prev => ({ ...prev, temperature: parseFloat(e.target.value) }))}
                        disabled={isSubmitting}
                    />
                </div>

                <div className="space-y-2">
                    <Label htmlFor="functions">Functions (comma-separated)</Label>
                    <Input
                        id="functions"
                        value={formData.functions}
                        onChange={(e) => setFormData(prev => ({ ...prev, functions: e.target.value }))}
                        placeholder="end_call, transfer_call"
                        className="border-slate-300"
                        disabled={isSubmitting}
                    />
                </div>

                <div className="space-y-2">
                    <Label htmlFor="prompt">Prompt *</Label>
                    <Textarea
                        id="prompt"
                        value={formData.prompt}
                        onChange={(e) => setFormData(prev => ({ ...prev, prompt: e.target.value }))}
                        placeholder="Enter bot prompt and instructions..."
                        className="border-slate-300 focus:border-slate-500 min-h-[100px]"
                        disabled={isSubmitting}
                    />
                </div>

                <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                        <Label htmlFor="sipMode">SIP Mode</Label>
                        <Select
                            value={formData.sipMode}
                            onValueChange={(value: any) => setFormData(prev => ({ ...prev, sipMode: value }))}
                            disabled={isSubmitting}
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
                    <div className="space-y-2">
                        <Label htmlFor="numEndpoints">Number of Endpoints</Label>
                        <Input
                            id="numEndpoints"
                            type="number"
                            value={formData.numEndpoints}
                            onChange={(e) => setFormData(prev => ({ ...prev, numEndpoints: parseInt(e.target.value) || 1 }))}
                            className="border-slate-300"
                            disabled={isSubmitting}
                        />
                    </div>
                </div>

                <div className="space-y-3 border border-slate-200 rounded-md p-4 bg-slate-50">
                    <Label>Audio & Video Settings</Label>
                    <div className="space-y-2">
                        <div className="flex items-center gap-3">
                            <input
                                type="checkbox"
                                id="audioIn"
                                checked={formData.audioInEnabled}
                                onChange={(e) => setFormData(prev => ({ ...prev, audioInEnabled: e.target.checked }))}
                                disabled={isSubmitting}
                                className="w-4 h-4 text-blue-600 bg-white border-gray-300 rounded focus:ring-blue-500 focus:ring-2 cursor-pointer disabled:cursor-not-allowed disabled:opacity-50"
                            />
                            <label htmlFor="audioIn" className="text-sm font-medium text-slate-700 cursor-pointer">
                                Audio In Enabled
                            </label>
                        </div>
                        <div className="flex items-center gap-3">
                            <input
                                type="checkbox"
                                id="audioOut"
                                checked={formData.audioOutEnabled}
                                onChange={(e) => setFormData(prev => ({ ...prev, audioOutEnabled: e.target.checked }))}
                                disabled={isSubmitting}
                                className="w-4 h-4 text-blue-600 bg-white border-gray-300 rounded focus:ring-blue-500 focus:ring-2 cursor-pointer disabled:cursor-not-allowed disabled:opacity-50"
                            />
                            <label htmlFor="audioOut" className="text-sm font-medium text-slate-700 cursor-pointer">
                                Audio Out Enabled
                            </label>
                        </div>
                        <div className="flex items-center gap-3">
                            <input
                                type="checkbox"
                                id="cameraOut"
                                checked={formData.cameraOutEnabled}
                                onChange={(e) => setFormData(prev => ({ ...prev, cameraOutEnabled: e.target.checked }))}
                                disabled={isSubmitting}
                                className="w-4 h-4 text-blue-600 bg-white border-gray-300 rounded focus:ring-blue-500 focus:ring-2 cursor-pointer disabled:cursor-not-allowed disabled:opacity-50"
                            />
                            <label htmlFor="cameraOut" className="text-sm font-medium text-slate-700 cursor-pointer">
                                Camera Out Enabled
                            </label>
                        </div>
                        <div className="flex items-center gap-3">
                            <input
                                type="checkbox"
                                id="video"
                                checked={formData.video}
                                onChange={(e) => setFormData(prev => ({ ...prev, video: e.target.checked }))}
                                disabled={isSubmitting}
                                className="w-4 h-4 text-blue-600 bg-white border-gray-300 rounded focus:ring-blue-500 focus:ring-2 cursor-pointer disabled:cursor-not-allowed disabled:opacity-50"
                            />
                            <label htmlFor="video" className="text-sm font-medium text-slate-700 cursor-pointer">
                                Video Enabled
                            </label>
                        </div>
                        <div className="flex items-center gap-3">
                            <input
                                type="checkbox"
                                id="recordAudio"
                                checked={formData.recordAudio}
                                onChange={(e) => setFormData(prev => ({ ...prev, recordAudio: e.target.checked }))}
                                disabled={isSubmitting}
                                className="w-4 h-4 text-blue-600 bg-white border-gray-300 rounded focus:ring-blue-500 focus:ring-2 cursor-pointer disabled:cursor-not-allowed disabled:opacity-50"
                            />
                            <label htmlFor="recordAudio" className="text-sm font-medium text-slate-700 cursor-pointer">
                                Record Audio
                            </label>
                        </div>
                    </div>
                </div>

                <div className="space-y-3 border border-slate-200 rounded-md p-4 bg-slate-50">
                    <Label>VAD Parameters</Label>
                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label htmlFor="vadConfidence">Confidence ({formData.vadConfidence})</Label>
                            <Input
                                id="vadConfidence"
                                type="range"
                                min="0"
                                max="1"
                                step="0.1"
                                value={formData.vadConfidence}
                                onChange={(e) => setFormData(prev => ({ ...prev, vadConfidence: parseFloat(e.target.value) }))}
                                disabled={isSubmitting}
                            />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="vadMinVolume">Min Volume ({formData.vadMinVolume})</Label>
                            <Input
                                id="vadMinVolume"
                                type="range"
                                min="0"
                                max="1"
                                step="0.1"
                                value={formData.vadMinVolume}
                                onChange={(e) => setFormData(prev => ({ ...prev, vadMinVolume: parseFloat(e.target.value) }))}
                                disabled={isSubmitting}
                            />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="vadStartSecs">Start Secs</Label>
                            <Input
                                id="vadStartSecs"
                                type="number"
                                step="0.1"
                                value={formData.vadStartSecs}
                                onChange={(e) => setFormData(prev => ({ ...prev, vadStartSecs: parseFloat(e.target.value) }))}
                                className="border-slate-300"
                                disabled={isSubmitting}
                            />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="vadStopSecs">Stop Secs</Label>
                            <Input
                                id="vadStopSecs"
                                type="number"
                                step="0.1"
                                value={formData.vadStopSecs}
                                onChange={(e) => setFormData(prev => ({ ...prev, vadStopSecs: parseFloat(e.target.value) }))}
                                className="border-slate-300"
                                disabled={isSubmitting}
                            />
                        </div>
                    </div>
                </div>
            </div>

            <div style={{ height: '24px' }} />

            <div className="flex justify-end space-x-2 pt-4 border-t" style={{ justifyContent: 'end' }}>
                <Button variant="outline" onClick={() => onOpenChange(false)} disabled={isSubmitting}>
                    Cancel
                </Button>
                <div style={{ width: '12px' }} />
                <Button
                    onClick={handleSubmit}
                    className="bg-slate-900 hover:bg-slate-800 text-white"
                    disabled={isSubmitting}
                >
                    {isSubmitting ? (
                        <>
                            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                            Creating...
                        </>
                    ) : (
                        "Create Bot"
                    )}
                </Button>
            </div>
        </>
    );
}