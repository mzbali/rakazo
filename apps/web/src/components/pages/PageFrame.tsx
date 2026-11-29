import { useExternalLinkOpener } from "@rakazo/chat-ui/web";
import type { PageSectionAnchor, PageState } from "@rakazo/contracts";
import {
  createPageImageResponder,
  pageAskAnswer,
  pageAskRequest,
  pageCopyRequest,
  pageCopyResult,
  pageLinkRequest,
  pageReviewSections,
  pageStateRequest,
} from "@rakazo/core";
import type { CSSProperties } from "react";
import { useCallback, useMemo, useRef, useState } from "react";
import { writeClipboard } from "../../lib/copy-text";
import { pageFrameHeight } from "../../lib/pages/page-cards";
import { visualImageSrc } from "../../lib/pages/visual-images";
import { SandboxedHtmlViewer } from "../messages/SandboxedHtmlViewer";

/**
 * A page document in the sandboxed viewer. Only an `interactive` frame acts for its page (copy,
 * open a link, offer a reply), and only right after the person used that frame: the viewer
 * shell vouches for a click or key inside it, the frame still has focus, and that click or key
 * has not been used for another action yet. Previews draw only.
 * An interactive frame prints whole: on paper it keeps the width the page was drawn at, so the
 * page's last reported height still fits it, and the browser scales it to the paper.
 */
export function PageFrame({
  document,
  title,
  interactive = false,
  onHeight,
  previewScrollTop,
  onReply,
  portalContainer,
  onAsk,
  onSections,
  onSaveState,
  images,
}: {
  portalContainer?: HTMLElement | null;
  document: string;
  title: string;
  interactive?: boolean;
  onHeight?: (height: number) => void;
  /** The card's scroll position in the preview document's unscaled pixels. */
  previewScrollTop?: number;
  /** Where a page's reply button puts its text; without it the page offers no replies. */
  onReply?: (text: unknown) => void;
  /** Sends a page's question to its bot; without it the page asks nothing. */
  onAsk?: (text: string) => Promise<string | null>;
  onSections?: (sections: PageSectionAnchor[]) => void;
  onSaveState?: (values: PageState) => void;
  /**
   * The pictures this frame's own message carries. A frame may ask for these ids and nothing
   * else, and the answer is a data URI, so the sandbox never loads from the network.
   */
  images?: ReadonlyArray<{ id: string }>;
}) {
  const { open, dialog } = useExternalLinkOpener(portalContainer);
  const box = useRef<HTMLDivElement>(null);
  const [drawnAt, setDrawnAt] = useState<CSSProperties | undefined>(undefined);
  const usedGesture = useRef<string | null>(null);
  const answerImage = useMemo(() => createPageImageResponder(visualImageSrc), [document]);
  const scrollablePreview = previewScrollTop !== undefined;
  const receive = useCallback(
    (data: unknown, answer: (message: object) => void, focused: boolean) => {
      if (!data || typeof data !== "object") return;
      const message = data as {
        type?: unknown;
        height?: unknown;
        scrollHeight?: unknown;
        text?: unknown;
        gesture?: unknown;
      };
      // A picture is a read of the message's own data, not an action: it needs no click or key.
      if (answerImage(data, images, answer)) return;
      if (message.type === "rakazo-page:height" && typeof message.height === "number") {
        const height = pageFrameHeight(message.height);
        if (interactive && box.current) {
          setDrawnAt({
            "--page-width": `${box.current.offsetWidth}px`,
            "--page-height": `${height}px`,
          } as CSSProperties);
        }
        const scrollHeight = message.scrollHeight;
        onHeight?.(
          scrollablePreview &&
            typeof scrollHeight === "number" &&
            Number.isFinite(scrollHeight) &&
            scrollHeight >= 0
            ? pageFrameHeight(scrollHeight)
            : height,
        );
        return;
      }
      const sections = onSections && pageReviewSections(data);
      if (sections) onSections(sections);
      const values = interactive && onSaveState ? pageStateRequest(data) : null;
      if (values) {
        onSaveState?.(values);
        return;
      }
      const { gesture } = message;
      const fresh =
        interactive && focused && typeof gesture === "string" && gesture !== usedGesture.current;
      const ask = interactive ? pageAskRequest(data) : null;
      if (ask && onAsk) {
        // A page waits on every question, so one it may not send is answered at once.
        if (!fresh) {
          answer(pageAskAnswer(ask.id, null));
          return;
        }
        usedGesture.current = gesture;
        void onAsk(ask.text).then((text) => answer(pageAskAnswer(ask.id, text)));
        return;
      }
      if (!fresh) return;
      const copy = pageCopyRequest(data);
      const url = copy ? null : pageLinkRequest(data);
      const reply = !copy && !url && message.type === "rakazo-page:reply" && onReply;
      if (!copy && !url && !reply) return;
      usedGesture.current = gesture;
      if (copy) void writeClipboard(copy.text).then((ok) => answer(pageCopyResult(copy.id, ok)));
      else if (url) open(url);
      else if (reply) reply(message.text);
    },
    [
      interactive,
      onAsk,
      onHeight,
      onReply,
      onSaveState,
      onSections,
      open,
      scrollablePreview,
      images,
      answerImage,
    ],
  );
  return (
    <>
      <div
        ref={box}
        style={drawnAt}
        className={`h-full ${interactive ? "print:mx-auto print:h-(--page-height) print:w-(--page-width)" : ""}`}
      >
        <SandboxedHtmlViewer
          key={images ? document : undefined}
          html={document}
          title={title}
          className="bg-transparent"
          previewScrollTop={previewScrollTop}
          onFrameMessage={receive}
        />
      </div>
      {dialog}
    </>
  );
}
