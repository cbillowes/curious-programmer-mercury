"use client";

import { useState } from "react";
import { FaListOl } from "react-icons/fa6";
import ReactMarkdown from "react-markdown";

import { Button } from "@/components/button";
import { getHeadingId, HeadingLink } from "@/components/heading-link";
import { Modal, ModalBody, ModalHeader } from "@/components/modal";

export function Summary({ summary, text }: { summary?: string; text: string }) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div>
      <Button onClick={() => setIsOpen(true)} className="fixed right-2 bottom-2 z-100 rounded-full">
        <FaListOl aria-label="Table of Contents" />
      </Button>
      <Modal show={isOpen} size="lg" onClose={() => setIsOpen(false)} className="z-100">
        <ModalHeader>Table of Contents</ModalHeader>
        <ModalBody>
          <div className="mb-2">{summary}</div>
          <ReactMarkdown
            components={{
              h2: ({ children }) => {
                const id = getHeadingId(children);
                return (
                  <HeadingLink id={id}>
                    <a href={`#${id}`} onClick={() => setIsOpen(false)}>
                      {children}
                    </a>
                  </HeadingLink>
                );
              },
              h3: ({ children }) => {
                const id = getHeadingId(children);
                return (
                  <div className="ml-8">
                    <HeadingLink id={id}>
                      <a href={`#${id}`} onClick={() => setIsOpen(false)}>
                        {children}
                      </a>
                    </HeadingLink>
                  </div>
                );
              },
              h4: ({ children }) => {
                const id = getHeadingId(children);
                return (
                  <div className="ml-16">
                    <HeadingLink id={id}>
                      <a href={`#${id}`} onClick={() => setIsOpen(false)}>
                        {children}
                      </a>
                    </HeadingLink>
                  </div>
                );
              },
              h5: () => <></>,
              h6: () => <></>,
              strong: () => <></>,
              em: () => <></>,
              span: () => <></>,
              div: () => <></>,
              p: () => <></>,
              code: () => <></>,
              img: () => <></>,
              a: () => <></>,
              ul: () => <></>,
              ol: () => <></>,
              li: () => <></>,
            }}
          >
            {text}
          </ReactMarkdown>
        </ModalBody>
      </Modal>
    </div>
  );
}
