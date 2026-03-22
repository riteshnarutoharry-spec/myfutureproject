"use client";

import { ScrollArea } from "@app/components/ui/scroll-area";
import { Separator } from "@app/components/ui/separator";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@app/components/ui/accordion";

interface ApproverItem {
  title: string;
  text: string;
  author: string;
  date: string;
}

interface CommentItemProps {
  instanceId: string;
  workflowStatus: string;
  approvers: ApproverItem[];
}

export const CommentsSection = ({ comments }: { comments: CommentItemProps[] }) => {

  return (
    <div className="w-full border rounded-2xl mb-5">
      <h2 className="text-lg font-semibold px-3 py-3">Comments</h2>
      <Separator className="mb-3" />

      <div className="px-4 pb-3">
        {comments.length > 0 ? (
          <ScrollArea className="h-80 pr-3">
            <Accordion type="multiple" className="w-full">
              <div className="space-y-6">
                {comments.map((instance, iIndex) => (
                  <AccordionItem
                    key={iIndex}
                    value={instance?.instanceId}
                    className={`rounded-md mb-3 transition-all `}
                  >
                    <div key={iIndex} className="border p-3 rounded-xl">
                      {/* Instance Header */}

                      <AccordionTrigger className="text-left no-underline hover:no-underline focus:no-underline cursor-pointer rounded-md py-0">
                        {" "}
                        <span className="text-m font-bold mb-1">
                          Task ID {instance.instanceId} | Status: {instance.workflowStatus}
                        </span>
                      </AccordionTrigger>
                      <br />
                      {/* Approvers */}
                      <AccordionContent className="pb-0">
                        <div className="space-y-4">
                          {instance.approvers?.length == 0 && (
                            <p className="text-center py-5"> No comments in the task</p>
                          )}
                          {instance.approvers.map((comment, cIndex) => (
                            <div key={cIndex}>
                              <p className="font-bold text-m">{comment.title}</p>

                              <p className="text-sm font-semibold text-foreground mt-1">
                                {comment.text}
                              </p>

                              <p className="mt-1 text-xs text-gray-500">
                                {comment.author} &nbsp; | &nbsp; {comment.date}
                              </p>

                              {cIndex !== instance.approvers.length - 1 && (
                                <Separator className="my-3" />
                              )}
                            </div>
                          ))}
                        </div>
                      </AccordionContent>
                    </div>
                  </AccordionItem>
                ))}
              </div>
            </Accordion>
          </ScrollArea>
        ) : (
          <div className="h-80 flex items-center justify-center text-gray-400 text-sm">
            No comments
          </div>
        )}
      </div>
    </div>
  );
};
