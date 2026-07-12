import { useState, useRef } from "react";
import { Send, Sparkles, Loader2 } from "lucide-react";
import { useI18n } from "@/lib/i18n";

interface LLMPromptBarProps {
  onSubmit: (prompt: string) => void;
  isLoading?: boolean;
}

export function LLMPromptBar({ onSubmit, isLoading }: LLMPromptBarProps) {
  const [value, setValue] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);
  const { t } = useI18n();
  const demoPrompts = [
    t("llm.prompt.assetsByType"),
    t("llm.prompt.costByPriority"),
    t("llm.prompt.criticalAssets"),
  ];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!value.trim() || isLoading) return;
    onSubmit(value.trim());
    setValue("");
  };

  return (
    <div className="border-t border-border bg-card">
      <div className="flex flex-wrap gap-2 px-3 pt-3 sm:px-4">
        {demoPrompts.map((prompt) => (
          <button
            key={prompt}
            type="button"
            onClick={() => {
              if (isLoading) return;
              setValue(prompt);
              inputRef.current?.focus();
            }}
            className="rounded-full border border-border bg-secondary/30 px-3 py-1 text-left text-[11px] text-muted-foreground transition-colors hover:border-primary/40 hover:text-foreground sm:text-xs"
            disabled={isLoading}
          >
            {prompt}
          </button>
        ))}
      </div>
      <form
        onSubmit={handleSubmit}
        className="flex items-center gap-3 px-3 py-3 sm:px-4"
      >
        <div className="hidden items-center gap-2 text-primary sm:flex">
          <Sparkles className="h-4 w-4" />
          <span className="text-xs font-semibold tracking-wide uppercase">{t("llm.badge")}</span>
        </div>
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary sm:hidden">
          <Sparkles className="h-4 w-4" />
        </div>
        <input
          ref={inputRef}
          type="text"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          placeholder={t("llm.placeholder")}
          className="min-w-0 flex-1 bg-transparent text-sm text-foreground placeholder:text-muted-foreground outline-none"
          disabled={isLoading}
        />
        <button
          type="submit"
          disabled={!value.trim() || isLoading}
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-primary text-primary-foreground transition-colors hover:bg-primary/90 disabled:opacity-40"
        >
          {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
        </button>
      </form>
    </div>
  );
}
