import { Card, CardContent } from "@app/components/ui/card";
import { ScrollArea } from "@app/components/ui/scroll-area";
import { Assets } from '@app/components/assets'

export function AppFormWrapper({ children }: any) {
  return (
    <div className="relative min-h-screen overflow-hidden h-screen">
      <div className="fixed inset-0 -z-10 w-screen h-screen">
        <Assets.onBoardBG className="w-screen h-screen" />
      </div>
      <div className="px-10 py-10 h-full">
        <Card className="w-full h-full border-0 rounded-2xl shadow-lg bg-primary-foreground">
          <CardContent className="py-2 h-full">
            <ScrollArea className="h-[calc(100%-0.1rem)] pr-4">
              {children}
            </ScrollArea>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
