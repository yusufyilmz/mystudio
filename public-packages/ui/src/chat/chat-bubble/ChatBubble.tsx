import "../chat-motion.css";

import type { ComponentProps, ReactNode } from "react";

import { cva, type VariantProps } from "class-variance-authority";
import { CheckCheck } from "lucide-react";

import { Avatar } from "../../feedback/avatar";
import { cn } from "../../styles/cn";

export const chatBubbleVariants = cva("w-fit max-w-full wrap-anywhere", {
  defaultVariants: { size: "md", variant: "received" },
  variants: {
    size: {
      lg: "px-4 py-3.5 text-lg leading-7",
      md: "px-4 py-3 text-base leading-6",
      sm: "px-3 py-2.5 text-sm leading-[21px]",
    },
    variant: {
      received:
        "rounded-2xl border border-primary/20 bg-primary/10 text-foreground shadow-sm motion-lift",
      sent: "ml-auto rounded-2xl border border-primary/35 bg-primary/20 text-foreground shadow-xs motion-lift",
      system:
        "mx-auto rounded-xl bg-primary/5 shadow-sm backdrop-blur-sm text-center text-muted-foreground",
    },
  },
});

export type ChatBubbleProps = Omit<ComponentProps<"div">, "children"> &
  VariantProps<typeof chatBubbleVariants> & {
    /** Set only on a newly inserted message. Keep its key stable while streaming. */
    arriving?: boolean;
    children: ReactNode;
    /** Show a sender header. Received messages also show an avatar. */
    sender?: string;
    /** Defaults to the first two letters of the sender's name. */
    initials?: string;
    avatarSrc?: string;
    /** Presence text for a received message. */
    status?: string;
    showSenderStatus?: boolean;
    /** Time formatted in the caller's locale. */
    time?: ReactNode;
    dateTime?: string;
    /** Delivery receipt below a sent message. */
    delivery?: ReactNode;
  };

/** A received, sent or system message. Add sender, time or delivery details for a full chat message. */
export function ChatBubble({
  arriving,
  avatarSrc,
  children,
  className,
  dateTime,
  delivery,
  initials,
  sender,
  showSenderStatus = true,
  size = "md",
  status,
  time,
  variant = "received",
  ...props
}: ChatBubbleProps) {
  const isSent = variant === "sent";
  const showHeader = variant !== "system" && (Boolean(sender) || time != null);
  const showDelivery = isSent && delivery != null;
  const hasDetails = showHeader || showDelivery;
  const bubble = (
    <div
      className={cn(chatBubbleVariants({ size, variant }), !hasDetails && className)}
      data-arriving={(!hasDetails && arriving) || undefined}
      data-size={size ?? "md"}
      data-slot="chat-bubble"
      data-variant={variant ?? "received"}
      {...(hasDetails ? {} : props)}
    >
      {children}
    </div>
  );

  if (!hasDetails) return bubble;

  return (
    <div
      className={cn("flex w-full flex-col gap-1.5", isSent && "items-end", className)}
      data-arriving={arriving || undefined}
      data-role={variant}
      data-slot="chat-message-bubble"
      {...props}
    >
      {showHeader && (
        <div className="flex w-full items-center gap-2 px-1">
          {sender && (
            <div className="flex min-w-0 items-center gap-1.5">
              {!isSent && (
                <Avatar
                  initials={initials ?? sender.trim().slice(0, 2).toUpperCase()}
                  size="sm"
                  src={avatarSrc}
                />
              )}
              <span className="truncate text-xs font-semibold text-foreground">{sender}</span>
              {!isSent && showSenderStatus && status && (
                <span className="text-xs text-muted-foreground">{status}</span>
              )}
            </div>
          )}
          {time != null && (
            <time className="ms-auto shrink-0 text-xs text-muted-foreground" dateTime={dateTime}>
              {time}
            </time>
          )}
        </div>
      )}
      {bubble}
      {showDelivery && (
        <div className="flex items-center justify-end gap-1 px-1 text-xs text-muted-foreground">
          <CheckCheck aria-hidden="true" className="shrink-0" size={14} />
          <span>{delivery}</span>
        </div>
      )}
    </div>
  );
}
