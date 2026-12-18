import React, { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Camera, Check, Image as ImageIcon, RotateCcw, SwitchCamera, X } from 'lucide-react';
import { LUXURY_EASE } from './BlurReveal';
import { fileToResizedDataUrl } from '../utils/cutout';

interface CameraCaptureModalProps {
  isOpen: boolean;
  title?: string;
  subtitle?: string;
  onClose: () => void;
  onCapture: (dataUrl: string) => void;
}

export const CameraCaptureModal: React.FC<CameraCaptureModalProps> = ({
  isOpen,
  title = 'Tirar Fotografia',
  subtitle = 'Enquadra o teu look ou peça',
  onClose,
  onCapture,
}) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const nativeCameraInputRef = useRef<HTMLInputElement>(null);
  const fileGalleryInputRef = useRef<HTMLInputElement>(null);

  const [facingMode, setFacingMode] = useState<'environment' | 'user'>('environment');
  const [status, setStatus] = useState<'starting' | 'ready' | 'error'>('starting');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [capturedUrl, setCapturedUrl] = useState<string | null>(null);
  const [flash, setFlash] = useState(false);

  const stopStream = useCallback(() => {
    if (streamRef.current) {
      for (const track of streamRef.current.getTracks()) {
        track.stop();
      }
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
  }, []);

  const startCamera = useCallback(
    async (mode: 'environment' | 'user') => {
      stopStream();
      setCapturedUrl(null);
      setErrorMsg(null);
      setStatus('starting');

      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        setStatus('error');
        setErrorMsg('A câmara em direto não está disponível neste navegador.');
        return;
      }

      try {
        let stream: MediaStream;
        try {
          stream = await navigator.mediaDevices.getUserMedia({
            video: {
              facingMode: { ideal: mode },
              width: { ideal: 1280 },
              height: { ideal: 1600 },
            },
            audio: false,
          });
        } catch {
          // Fallback without facingMode constraints (desktop webcams / strict devices)
          stream = await navigator.mediaDevices.getUserMedia({
            video: true,
            audio: false,
          });
        }

        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          await videoRef.current.play().catch(() => undefined);
        }
        setStatus('ready');
      } catch (err) {
        const message =
          err instanceof Error && err.name === 'NotAllowedError'
            ? 'Permissão da câmara recusada. Podes usar a câmara do telemóvel ou escolher da galeria.'
            : 'Não foi possível ligar a câmara em direto aqui. Usa uma das opções abaixo.';
        setErrorMsg(message);
        setStatus('error');
      }
    },
    [stopStream]
  );

  useEffect(() => {
    if (!isOpen) {
      stopStream();
      setCapturedUrl(null);
      return;
    }
    void startCamera(facingMode);
    return () => {
      stopStream();
    };
  }, [isOpen, facingMode, startCamera, stopStream]);

  const handleSnap = () => {
    const video = videoRef.current;
    if (!video || video.videoWidth === 0 || video.videoHeight === 0) return;

    setFlash(true);
    window.setTimeout(() => setFlash(false), 180);

    const maxDim = 1080;
    const scale = Math.min(1, maxDim / Math.max(video.videoWidth, video.videoHeight));
    const w = Math.max(1, Math.round(video.videoWidth * scale));
    const h = Math.max(1, Math.round(video.videoHeight * scale));

    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Un-mirror selfie preview when capturing
    if (facingMode === 'user') {
      ctx.translate(w, 0);
      ctx.scale(-1, 1);
    }
    ctx.drawImage(video, 0, 0, w, h);

    const dataUrl = canvas.toDataURL('image/jpeg', 0.9);
    setCapturedUrl(dataUrl);
  };

  const handleConfirmCaptured = () => {
    if (!capturedUrl) return;
    const finalUrl = capturedUrl;
    stopStream();
    setCapturedUrl(null);
    onCapture(finalUrl);
    onClose();
  };

  const handleFallbackFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const dataUrl = await fileToResizedDataUrl(file, 1080, 0.9);
      stopStream();
      onCapture(dataUrl);
      onClose();
    } catch {
      setErrorMsg('Não foi possível abrir essa imagem. Tenta outro ficheiro JPG ou PNG.');
      setStatus('error');
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.28, ease: LUXURY_EASE }}
          className="fixed inset-0 z-[60] flex items-end sm:items-center justify-center bg-black/80 backdrop-blur-md sm:p-4"
          onClick={() => {
            stopStream();
            onClose();
          }}
        >
          <motion.div
            initial={{ opacity: 0, y: 28, scale: 0.97, filter: 'blur(8px)' }}
            animate={{ opacity: 1, y: 0, scale: 1, filter: 'blur(0px)' }}
            exit={{ opacity: 0, y: 20, scale: 0.97, filter: 'blur(8px)' }}
            transition={{ duration: 0.38, ease: LUXURY_EASE }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-t-3xl sm:rounded-3xl bg-[#111113] text-[#FAF8F5] border border-white/15 overflow-hidden shadow-2xl pb-safe"
          >
            {/* Header */}
            <div className="px-5 pt-4 pb-3 flex items-center justify-between gap-3 border-b border-white/10">
              <div>
                <span className="font-script ink-bleed text-4xl text-[#F4CEDB] block leading-none">
                  {title}
                </span>
                <p className="text-xs text-zinc-400 mt-0.5">{subtitle}</p>
              </div>
              <button
                type="button"
                onClick={() => {
                  stopStream();
                  onClose();
                }}
                aria-label="Fechar câmara"
                className="min-w-[42px] min-h-[42px] rounded-full bg-white/10 hover:bg-white/15 flex items-center justify-center text-[#FAF8F5] transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Live Viewfinder / Captured Preview / Fallback */}
            <div className="relative aspect-[3/4] max-h-[62dvh] w-full bg-black flex items-center justify-center overflow-hidden">
              {capturedUrl ? (
                <motion.img
                  initial={{ opacity: 0, scale: 1.03, filter: 'blur(6px)' }}
                  animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }}
                  transition={{ duration: 0.35, ease: LUXURY_EASE }}
                  src={capturedUrl}
                  alt="Pré-visualização da foto"
                  className="w-full h-full object-cover"
                />
              ) : status === 'error' ? (
                <div className="p-6 text-center max-w-xs space-y-4">
                  <div className="w-12 h-12 rounded-2xl bg-[#F4CEDB]/15 text-[#F4CEDB] flex items-center justify-center mx-auto">
                    <Camera className="w-6 h-6" />
                  </div>
                  <p className="text-sm text-zinc-200 leading-relaxed">{errorMsg}</p>
                  <div className="flex flex-col gap-2.5 pt-1">
                    <button
                      type="button"
                      onClick={() => nativeCameraInputRef.current?.click()}
                      className="min-h-[44px] w-full rounded-2xl bg-[#F4CEDB] text-zinc-950 text-xs font-bold flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <Camera className="w-4 h-4" />
                      <span>Câmara Nativa</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => fileGalleryInputRef.current?.click()}
                      className="min-h-[44px] w-full rounded-2xl bg-white/10 text-[#FAF8F5] text-xs font-semibold flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <ImageIcon className="w-4 h-4" />
                      <span>Escolher da Galeria</span>
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  <video
                    ref={videoRef}
                    autoPlay
                    playsInline
                    muted
                    className={`w-full h-full object-cover transition-opacity duration-300 ${
                      status === 'ready' ? 'opacity-100' : 'opacity-0'
                    } ${facingMode === 'user' ? '-scale-x-100' : ''}`}
                  />

                  {status === 'starting' && (
                    <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 text-xs text-zinc-400">
                      <Camera className="w-6 h-6 text-[#F4CEDB] animate-pulse" />
                      <span>A ligar a câmara…</span>
                    </div>
                  )}

                  {/* Subtle Editorial Viewfinder Guides */}
                  {status === 'ready' && (
                    <div className="pointer-events-none absolute inset-5 border border-white/15 rounded-2xl">
                      <span className="absolute -top-px -left-px w-5 h-5 border-t-2 border-l-2 border-[#F4CEDB] rounded-tl-xl" />
                      <span className="absolute -top-px -right-px w-5 h-5 border-t-2 border-r-2 border-[#F4CEDB] rounded-tr-xl" />
                      <span className="absolute -bottom-px -left-px w-5 h-5 border-b-2 border-l-2 border-[#F4CEDB] rounded-bl-xl" />
                      <span className="absolute -bottom-px -right-px w-5 h-5 border-b-2 border-r-2 border-[#F4CEDB] rounded-br-xl" />
                    </div>
                  )}
                </>
              )}

              {/* Shutter Flash */}
              <AnimatePresence>
                {flash && (
                  <motion.div
                    initial={{ opacity: 0.9 }}
                    animate={{ opacity: 0 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.22 }}
                    className="pointer-events-none absolute inset-0 bg-white"
                  />
                )}
              </AnimatePresence>
            </div>

            {/* Bottom Controls */}
            <div className="px-5 py-4 flex items-center justify-between gap-4 bg-[#111113]">
              {capturedUrl ? (
                <>
                  <button
                    type="button"
                    onClick={() => void startCamera(facingMode)}
                    className="min-h-[48px] px-4 rounded-2xl bg-white/10 hover:bg-white/15 text-xs font-semibold text-[#FAF8F5] flex items-center gap-2 transition-colors cursor-pointer"
                  >
                    <RotateCcw className="w-4 h-4" />
                    <span>Repetir</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleConfirmCaptured}
                    className="flex-1 min-h-[48px] rounded-2xl bg-[#F4CEDB] text-zinc-950 text-sm font-bold flex items-center justify-center gap-2 active:scale-[0.98] transition-transform cursor-pointer"
                  >
                    <Check className="w-4 h-4" />
                    <span>Usar Foto</span>
                  </button>
                </>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={() => fileGalleryInputRef.current?.click()}
                    aria-label="Escolher da galeria"
                    className="min-w-[46px] min-h-[46px] rounded-2xl bg-white/10 hover:bg-white/15 flex items-center justify-center text-[#FAF8F5] transition-colors cursor-pointer"
                  >
                    <ImageIcon className="w-5 h-5" />
                  </button>

                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.9 }}
                    disabled={status !== 'ready'}
                    onClick={handleSnap}
                    aria-label="Capturar fotografia"
                    className="w-16 h-16 rounded-full border-2 border-[#F4CEDB] p-1 flex items-center justify-center disabled:opacity-40 cursor-pointer"
                  >
                    <span className="w-full h-full rounded-full bg-[#FAF8F5] block" />
                  </motion.button>

                  <button
                    type="button"
                    onClick={() =>
                      setFacingMode((m) => (m === 'environment' ? 'user' : 'environment'))
                    }
                    aria-label="Trocar de câmara"
                    className="min-w-[46px] min-h-[46px] rounded-2xl bg-white/10 hover:bg-white/15 flex items-center justify-center text-[#FAF8F5] transition-colors cursor-pointer"
                  >
                    <SwitchCamera className="w-5 h-5" />
                  </button>
                </>
              )}
            </div>

            <input
              ref={nativeCameraInputRef}
              type="file"
              accept="image/*"
              capture="environment"
              className="hidden"
              onChange={handleFallbackFile}
            />
            <input
              ref={fileGalleryInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handleFallbackFile}
            />
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
