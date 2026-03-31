import { useState, useRef, useCallback } from 'react';
import { useLanguage } from '@/lib/language';
import { useVoiceChat } from '@workspace/api-client-react';
import { motion, AnimatePresence } from 'framer-motion';
import { Mic, MicOff, X, Volume2, Loader2, MessageCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';

type VoiceState = 'idle' | 'recording' | 'processing' | 'speaking';

const STATE_LABELS: Record<string, Record<VoiceState, string>> = {
  en: {
    idle: 'Tap mic to ask your health question',
    recording: 'Listening... tap again to stop',
    processing: 'Thinking...',
    speaking: 'Playing response',
  },
  hi: {
    idle: 'अपना स्वास्थ्य प्रश्न पूछने के लिए माइक दबाएं',
    recording: 'सुन रहा हूं... रोकने के लिए फिर दबाएं',
    processing: 'सोच रहा हूं...',
    speaking: 'जवाब सुनाया जा रहा है',
  },
  cg: {
    idle: 'स्वास्थ्य सवाल पूछे बर माइक दबावव',
    recording: 'सुनत हौं... रोके बर फेर दबावव',
    processing: 'सोचत हौं...',
    speaking: 'जवाब सुनात हौं',
  },
  bh: {
    idle: 'स्वास्थ्य सवाल पूछे खातिर माइक दबाईं',
    recording: 'सुनत बानी... रोके खातिर फेर दबाईं',
    processing: 'सोचत बानी...',
    speaking: 'जवाब सुनावत बानी',
  },
};

export function VoiceWidget() {
  const { language } = useLanguage();
  const [isOpen, setIsOpen] = useState(false);
  const [voiceState, setVoiceState] = useState<VoiceState>('idle');
  const [transcription, setTranscription] = useState('');
  const [response, setResponse] = useState('');
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const voiceChatMutation = useVoiceChat();

  const stateLabels = STATE_LABELS[language] || STATE_LABELS.en;

  const startRecording = useCallback(async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mimeType = MediaRecorder.isTypeSupported('audio/webm;codecs=opus')
        ? 'audio/webm;codecs=opus'
        : MediaRecorder.isTypeSupported('audio/webm')
        ? 'audio/webm'
        : 'audio/ogg';

      const recorder = new MediaRecorder(stream, { mimeType });
      chunksRef.current = [];

      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };

      recorder.onstop = async () => {
        stream.getTracks().forEach((t) => t.stop());
        const blob = new Blob(chunksRef.current, { type: mimeType });
        const reader = new FileReader();
        reader.onload = async (ev) => {
          const dataUrl = ev.target?.result as string;
          const base64 = dataUrl.split(',')[1];
          if (!base64) return;

          setVoiceState('processing');
          voiceChatMutation.mutate(
            { data: { audioBase64: base64, audioFormat: 'webm', language: language as any } },
            {
              onSuccess: (data) => {
                setTranscription(data.transcription || '');
                setResponse(data.response || '');
                if (data.audioBase64) {
                  const audio = new Audio(`data:audio/mp3;base64,${data.audioBase64}`);
                  audioRef.current = audio;
                  setVoiceState('speaking');
                  audio.onended = () => setVoiceState('idle');
                  audio.onerror = () => setVoiceState('idle');
                  audio.play().catch(() => setVoiceState('idle'));
                } else {
                  setVoiceState('idle');
                }
              },
              onError: () => {
                setResponse('Sorry, could not process your voice. Please try again.');
                setVoiceState('idle');
              },
            }
          );
        };
        reader.readAsDataURL(blob);
      };

      recorder.start();
      mediaRecorderRef.current = recorder;
      setVoiceState('recording');
    } catch {
      setResponse('Microphone access denied. Please allow microphone permission.');
    }
  }, [language, voiceChatMutation]);

  const stopRecording = useCallback(() => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();
    }
  }, []);

  const handleMicClick = () => {
    if (voiceState === 'idle') {
      setTranscription('');
      setResponse('');
      startRecording();
    } else if (voiceState === 'recording') {
      stopRecording();
    }
  };

  const handleClose = () => {
    if (voiceState === 'recording') stopRecording();
    if (audioRef.current) { audioRef.current.pause(); audioRef.current = null; }
    setIsOpen(false);
    setVoiceState('idle');
    setTranscription('');
    setResponse('');
  };

  return (
    <>
      {/* Floating button */}
      <motion.button
        whileHover={{ scale: 1.08 }}
        whileTap={{ scale: 0.95 }}
        onClick={() => setIsOpen(true)}
        className="fixed bottom-6 right-6 z-50 h-14 w-14 rounded-full bg-primary text-primary-foreground shadow-lg flex items-center justify-center"
        aria-label="Open voice assistant"
      >
        <MessageCircle className="h-6 w-6" />
      </motion.button>

      {/* Panel overlay */}
      <AnimatePresence>
        {isOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/30 z-50 backdrop-blur-sm"
              onClick={handleClose}
            />
            <motion.div
              initial={{ opacity: 0, y: 40, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 40, scale: 0.95 }}
              transition={{ type: 'spring', damping: 25, stiffness: 300 }}
              className="fixed bottom-24 right-6 z-50 w-80 bg-background rounded-3xl shadow-2xl border border-border/60 overflow-hidden"
            >
              {/* Header */}
              <div className="bg-primary/5 border-b border-border/40 px-5 py-4 flex items-center justify-between">
                <div>
                  <h3 className="font-semibold text-foreground">Voice Assistant</h3>
                  <p className="text-xs text-muted-foreground">Sehat Saathi AI</p>
                </div>
                <Button variant="ghost" size="icon" onClick={handleClose} className="h-8 w-8 rounded-full">
                  <X className="h-4 w-4" />
                </Button>
              </div>

              {/* Body */}
              <div className="p-5 flex flex-col gap-4 min-h-[200px]">
                {/* Status label */}
                <p className="text-xs text-center text-muted-foreground">{stateLabels[voiceState]}</p>

                {/* Mic button */}
                <div className="flex justify-center">
                  <motion.button
                    onClick={handleMicClick}
                    disabled={voiceState === 'processing' || voiceState === 'speaking'}
                    animate={voiceState === 'recording' ? { scale: [1, 1.1, 1] } : {}}
                    transition={voiceState === 'recording' ? { repeat: Infinity, duration: 1 } : {}}
                    className={`h-20 w-20 rounded-full flex items-center justify-center text-white shadow-lg transition-all disabled:opacity-50 ${
                      voiceState === 'recording'
                        ? 'bg-red-500 ring-4 ring-red-300'
                        : voiceState === 'processing'
                        ? 'bg-amber-500'
                        : voiceState === 'speaking'
                        ? 'bg-green-600'
                        : 'bg-primary'
                    }`}
                    aria-label={voiceState === 'recording' ? 'Stop recording' : 'Start recording'}
                  >
                    {voiceState === 'processing' ? (
                      <Loader2 className="h-8 w-8 animate-spin" />
                    ) : voiceState === 'speaking' ? (
                      <Volume2 className="h-8 w-8" />
                    ) : voiceState === 'recording' ? (
                      <MicOff className="h-8 w-8" />
                    ) : (
                      <Mic className="h-8 w-8" />
                    )}
                  </motion.button>
                </div>

                {/* Transcription */}
                {transcription && (
                  <div className="bg-muted/50 rounded-2xl px-4 py-3 border border-border/40">
                    <p className="text-xs text-muted-foreground mb-1 font-medium">You said:</p>
                    <p className="text-sm text-foreground leading-relaxed">{transcription}</p>
                  </div>
                )}

                {/* AI Response */}
                {response && (
                  <div className="bg-primary/5 rounded-2xl px-4 py-3 border border-primary/20">
                    <p className="text-xs text-primary font-medium mb-1">Sehat Saathi:</p>
                    <p className="text-sm text-foreground leading-relaxed">{response}</p>
                  </div>
                )}

                {/* Retry */}
                {(transcription || response) && voiceState === 'idle' && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => { setTranscription(''); setResponse(''); }}
                    className="self-center text-xs text-muted-foreground"
                  >
                    Clear and ask again
                  </Button>
                )}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
