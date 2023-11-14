import { ReactNode, useState } from 'react';
import { ChevronDown, LucideIcon, Maximize2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@/components/ui/collapsible';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { MaximizedProvider } from '@/features/buildings-overview/context/MaximizedContext';
import { CONTAINERS, HEIGHTS, SPACING, TRANSITIONS, TYPOGRAPHY } from '@/design-system/tokens';

interface CollapsibleSectionProps {
  id: string;
  title: string;
  icon?: LucideIcon;
  isOpen: boolean;
  onToggle: () => void;
  children: ReactNode;
}

export function CollapsibleSection({ 
  title, 
  icon: Icon,
  isOpen, 
  onToggle, 
  children 
}: CollapsibleSectionProps) {
  const [isMaximized, setIsMaximized] = useState(false);

  return (
    <>
      <Collapsible open={isOpen} onOpenChange={onToggle}>
        <div className={cn(CONTAINERS.section, TRANSITIONS.shadow, 'mb-4')}>
          <div className={cn(
            'flex items-center justify-between w-full p-4',
            'hover:bg-accent/5',
            TRANSITIONS.colors,
            'rounded-t-lg'
          )}>
            <CollapsibleTrigger className={cn('group flex items-center flex-1', SPACING.inline)}>
              {Icon && (
                <div className="flex items-center justify-center w-8 h-8 rounded-md bg-primary/10 text-primary">
                  <Icon className="h-4 w-4" />
                </div>
              )}
              <h2 className={TYPOGRAPHY.heading.section}>{title}</h2>
            </CollapsibleTrigger>
            
            <div className={cn('flex items-center', SPACING.inline)}>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setIsMaximized(true)}
                className={cn(HEIGHTS.button.sm, 'w-8 text-muted-foreground hover:text-foreground')}
              >
                <Maximize2 className="h-4 w-4" />
              </Button>
              <CollapsibleTrigger asChild>
                <button className="group">
                  <ChevronDown 
                    className={cn(
                      "h-5 w-5 text-muted-foreground group-hover:text-foreground",
                      TRANSITIONS.transform,
                      isOpen ? "rotate-180" : ""
                    )} 
                  />
                </button>
              </CollapsibleTrigger>
            </div>
          </div>
        
          <CollapsibleContent>
            <MaximizedProvider value={false}>
              <div className={cn('px-4 pb-4 pt-2', SPACING.items)}>
                {children}
              </div>
            </MaximizedProvider>
          </CollapsibleContent>
        </div>
      </Collapsible>

      <Dialog open={isMaximized} onOpenChange={setIsMaximized}>
        <DialogContent className="fixed inset-0 left-0 top-0 w-screen h-screen max-w-none max-h-none translate-x-0 translate-y-0 p-0 border-0 rounded-none sm:rounded-none flex flex-col">
          <DialogHeader className={cn('px-6 py-4 border-b-[1.5px] border-border flex-shrink-0')}>
            <div className={cn('flex items-center', SPACING.inline)}>
              {Icon && (
                <div className="flex items-center justify-center w-8 h-8 rounded-md bg-primary/10 text-primary">
                  <Icon className="h-4 w-4" />
                </div>
              )}
              <DialogTitle className={TYPOGRAPHY.heading.section}>{title}</DialogTitle>
            </div>
          </DialogHeader>
          <div className="flex-1 overflow-auto p-6 h-full">
            <MaximizedProvider value={true}>
              <div className="h-full">
                {children}
              </div>
            </MaximizedProvider>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}