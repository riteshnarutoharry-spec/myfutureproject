"use client";

import { useState } from "react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "@app/components/ui/dropdown-menu";
import { Assets } from "@app/components/assets";
import { cn } from "@app/lib/utils";

type Comment = {
  user: string;
  text: string;
  timeAgo: string;
};

type CommentDropdownProps = {
  comments: Comment[];
  onAddComment: (comment: string) => void;
};

export function CommentDropdown({ comments, onAddComment }: CommentDropdownProps) {
  const [newComment, setNewComment] = useState("");

  const handleAddComment = () => {
    if (!newComment.trim()) return;
    onAddComment(newComment);
    setNewComment("");
  };

  return (
    <DropdownMenu>
      {/* Trigger Button */}
      <DropdownMenuTrigger asChild>
        <button
          className={cn(
            "flex items-center gap-2 px-3 py-1 rounded-md border text-sm transition-colors",
            "border-muted-foreground text-muted-foreground",
            "data-[state=open]:bg-selectedBorder/10 data-[state=open]:border-selectedBorder data-[state=open]:text-selectedBorder"
          )}
        >
          <Assets.CommentIcon className="w-4 h-4" />
          Comment
        </button>
      </DropdownMenuTrigger>

      {/* Dropdown Content */}
      <DropdownMenuContent align="end" className="w-62 border rounded-lg p-3">
        {/* Existing Comments */}
        <div className="space-y-4 max-h-48 overflow-y-auto">
          {comments.map((c, i) => (
            <div key={i} className="flex gap-3">
              <div className="w-7 h-7 rounded-full bg-primary/20 flex items-center justify-center font-semibold text-foreground text-sm">
                {c.user.charAt(0).toUpperCase()}
              </div>
              <div className="flex-1 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">{c.user}</span>
                  <span className="text-xs text-foreground">{c.timeAgo}</span>
                </div>
                <p className="text-muted-foreground">{c.text}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Add Comment */}
        <div className="mt-3 border-t pt-2">
          <input
            type="text"
            value={newComment}
            onChange={(e) => setNewComment(e.target.value)}
            placeholder="Add Comment"
            className="w-full text-sm border-b focus:outline-none h-12"
          />
          <button
            onClick={handleAddComment}
            className="mt-2 px-3 py-1.5 text-sm rounded-md bg-selectedBorder text-card hover:bg-selectedBorder/90"
          >
            Done
          </button>
        </div>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
