import { Mic, MicOff, Square, Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useSpeechRecognition } from '@/hooks/useSpeechRecognition';

interface VoiceRecorderProps {
  lang: string;
  onTranscript: (text: string) => void;
  onSaved?: () => void;
}

export default function VoiceRecorder({ lang, onTranscript }: VoiceRecorderProps) {
  const { isListening, interim, transcript, error, supported, start, stop, abort } =
    useSpeechRecognition({ lang });

  const fullText = transcript + interim;

  const handleToggle = () => {
    if (isListening) {
      stop();
    } else {
      start();
    }
  };

  const handleConfirm = () => {
    if (fullText.trim()) {
      onTranscript(fullText.trim());
    }
    abort();
  };

  const handleCancel = () => {
    abort();
    onTranscript('');
  };

  if (!supported) {
    return (
      <div className="card p-8 text-center">
        <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-surface-alt text-txt-muted">
          <MicOff className="h-7 w-7" />
        </div>
        <p className="text-txt font-medium">当前浏览器不支持语音识别</p>
        <p className="mt-1 text-sm text-txt-secondary">
          建议使用 Chrome 或 Edge 浏览器，或使用下方手动输入
        </p>
      </div>
    );
  }

  return (
    <div className="card overflow-hidden">
      {/* 语音按钮区 */}
      <div className="flex flex-col items-center px-6 py-10">
        <div className="relative flex items-center justify-center">
          {/* 脉冲环 */}
          {isListening && (
            <>
              <span className="absolute inline-flex h-28 w-28 animate-pulse-ring rounded-full bg-accent/40" />
              <span className="absolute inline-flex h-28 w-28 animate-pulse-ring rounded-full bg-accent/30" style={{ animationDelay: '0.6s' }} />
            </>
          )}
          <button
            onClick={handleToggle}
            className={cn(
              'relative flex h-28 w-28 items-center justify-center rounded-full transition-all duration-300',
              isListening
                ? 'bg-accent text-white shadow-glow scale-105'
                : 'bg-primary text-white shadow-card hover:scale-105 hover:bg-primary-hover',
            )}
            aria-label={isListening ? '停止录音' : '开始录音'}
          >
            {isListening ? (
              <Square className="h-9 w-9" fill="currentColor" />
            ) : (
              <Mic className="h-11 w-11" />
            )}
          </button>
        </div>

        <p className="mt-5 font-serif text-lg text-txt">
          {isListening ? '正在聆听… 点击停止' : '点击麦克风开始语音录入'}
        </p>

        {/* 声波动效 */}
        {isListening && (
          <div className="mt-4 flex h-8 items-center gap-1">
            {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
              <span
                key={i}
                className="w-1 rounded-full bg-accent"
                style={{
                  height: '100%',
                  animation: `wave 1.2s ease-in-out ${i * 0.1}s infinite`,
                  transformOrigin: 'center',
                }}
              />
            ))}
          </div>
        )}
      </div>

      {/* 转写显示区 */}
      {(isListening || fullText) && (
        <div className="border-t border-border bg-surface-alt/50 px-6 py-5">
          <div className="mb-2 flex items-center gap-2 text-xs text-txt-muted">
            {isListening ? (
              <>
                <Loader2 className="h-3 w-3 animate-spin" />
                <span>实时转写中</span>
              </>
            ) : (
              <span>识别结果</span>
            )}
          </div>
          <p className="min-h-[3rem] font-serif text-base leading-relaxed text-txt">
            {transcript}
            {interim && <span className="text-txt-secondary">{interim}</span>}
            {!fullText && <span className="text-txt-muted">说出你的任务或反思…</span>}
          </p>

          {error && (
            <p className="mt-3 rounded-lg bg-accent/10 px-3 py-2 text-sm text-accent">
              {error}
            </p>
          )}

          {fullText && !isListening && (
            <div className="mt-4 flex gap-2">
              <button onClick={handleConfirm} className="btn-primary flex-1">
                确认使用
              </button>
              <button onClick={handleCancel} className="btn-ghost">
                丢弃
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
