import { cn } from "@/lib/utils";

type PageHeaderProps = {
  title: string;
  description?: string;
  className?: string;
  children?: React.ReactNode;
};

export function PageHeader({ title, description, className, children }: PageHeaderProps) {
  return (
    <div
      className={cn(
        "mb-5 sm:mb-7 flex flex-col md:flex-row md:items-center justify-between gap-4 rounded-2xl border border-slate-200/80 bg-white p-4 sm:p-6 shadow-civic-sm",
        className
      )}
    >
      <div className="space-y-1.5 min-w-0">
        <div className="flex items-center gap-3">
          <div className="w-1.5 h-7 sm:h-9 rounded-full bg-gradient-to-b from-emerald-600 to-teal-500 shrink-0 shadow-[0_2px_8px_rgba(5,150,105,0.28)]" />
          <h1 className="text-lg min-[380px]:text-xl sm:text-2xl md:text-[26px] font-hero font-extrabold tracking-tight text-slate-900 leading-tight">
            {title}
          </h1>
        </div>
        {description && (
          <p className="text-xs sm:text-sm text-slate-500 font-medium pl-4 leading-relaxed max-w-3xl border-l-2 border-emerald-600/20">
            {description}
          </p>
        )}
      </div>
      {children && (
        <div className="flex flex-wrap items-center gap-2 shrink-0 self-start md:self-center">
          {children}
        </div>
      )}
    </div>
  );
}
