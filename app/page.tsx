"use client";

import { useState, useRef, useCallback, useEffect } from "react";
import {
  VocalBridgeProvider,
  useVocalBridge,
  useTranscript,
  useAIAgent,
} from "@vocalbridgeai/react";
import { ConnectionState } from "@vocalbridgeai/sdk";

function VoiceChat({
  documentContent,
  documentName,
}: {
  documentContent: string;
  documentName: string;
}) {
  const {
    state,
    connect,
    disconnect,
    isMicrophoneEnabled,
    toggleMicrophone,
    error,
  } = useVocalBridge();
  const { transcript, clear } = useTranscript();
  const transcriptEndRef = useRef<HTMLDivElement>(null);

  // AI Agent integration: when Vocal Bridge asks a question,
  // send it to our backend which queries Claude with the document
  useAIAgent({
    onQuery: async (query: string) => {
      const res = await fetch("/api/ask", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query, documentContent, documentName }),
      });
      const data = await res.json();
      return data.answer;
    },
  });

  // Auto-scroll transcript
  useEffect(() => {
    transcriptEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [transcript]);

  const isConnected = state === ConnectionState.Connected;
  const isConnecting =
    state === ConnectionState.Connecting ||
    state === ConnectionState.WaitingForAgent;

  return (
    <div className="flex flex-col gap-4">
      {/* Connection controls */}
      <div className="flex items-center gap-3">
        {state === ConnectionState.Disconnected ? (
          <button
            onClick={connect}
            className="bg-green-600 hover:bg-green-700 text-white px-6 py-3 rounded-lg font-medium text-lg cursor-pointer transition-colors"
          >
            Start Voice Chat
          </button>
        ) : (
          <>
            <button
              onClick={disconnect}
              className="bg-red-600 hover:bg-red-700 text-white px-6 py-3 rounded-lg font-medium cursor-pointer transition-colors"
            >
              End Call
            </button>
            <button
              onClick={toggleMicrophone}
              className={`px-4 py-3 rounded-lg font-medium cursor-pointer transition-colors ${
                isMicrophoneEnabled
                  ? "bg-gray-600 hover:bg-gray-700 text-white"
                  : "bg-yellow-600 hover:bg-yellow-700 text-white"
              }`}
            >
              {isMicrophoneEnabled ? "Mute" : "Unmute"}
            </button>
          </>
        )}

        {/* Status indicator */}
        <span className="text-sm text-gray-400">
          {isConnecting && "Connecting..."}
          {isConnected && "Connected - start speaking!"}
          {state === ConnectionState.Disconnected && "Ready"}
        </span>
      </div>

      {error && (
        <div className="bg-red-900/30 border border-red-700 text-red-300 px-4 py-2 rounded-lg text-sm">
          {error.message}
        </div>
      )}

      {/* Transcript */}
      <div className="bg-gray-900 rounded-lg p-4 min-h-[300px] max-h-[500px] overflow-y-auto">
        <div className="flex justify-between items-center mb-3">
          <h3 className="text-sm font-medium text-gray-400 uppercase tracking-wide">
            Conversation
          </h3>
          {transcript.length > 0 && (
            <button
              onClick={clear}
              className="text-xs text-gray-500 hover:text-gray-300 cursor-pointer"
            >
              Clear
            </button>
          )}
        </div>

        {transcript.length === 0 ? (
          <p className="text-gray-500 text-sm italic">
            {isConnected
              ? "Listening... ask a question about your document."
              : "Connect to start a voice conversation with your document."}
          </p>
        ) : (
          <div className="space-y-3">
            {transcript.map(
              (
                entry: { role: string; text: string; timestamp: number },
                i: number
              ) => (
                <div
                  key={i}
                  className={`flex gap-2 ${
                    entry.role === "user" ? "justify-end" : "justify-start"
                  }`}
                >
                  <div
                    className={`max-w-[80%] px-3 py-2 rounded-lg text-sm ${
                      entry.role === "user"
                        ? "bg-blue-600 text-white"
                        : "bg-gray-700 text-gray-100"
                    }`}
                  >
                    <span className="font-medium text-xs opacity-70 block mb-1">
                      {entry.role === "user" ? "You" : "Agent"}
                    </span>
                    {entry.text}
                  </div>
                </div>
              )
            )}
            <div ref={transcriptEndRef} />
          </div>
        )}
      </div>
    </div>
  );
}

export default function Home() {
  const [documentContent, setDocumentContent] = useState("");
  const [documentName, setDocumentName] = useState("");
  const [isDocumentLoaded, setIsDocumentLoaded] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileUpload = useCallback(
    async (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (!file) return;

      setDocumentName(file.name);

      if (
        file.type === "text/plain" ||
        file.type === "application/json" ||
        file.type === "text/csv" ||
        file.type === "text/html" ||
        file.type === "text/xml" ||
        file.name.endsWith(".txt") ||
        file.name.endsWith(".md") ||
        file.name.endsWith(".json") ||
        file.name.endsWith(".csv") ||
        file.name.endsWith(".html") ||
        file.name.endsWith(".xml")
      ) {
        const text = await file.text();
        setDocumentContent(text);
        setIsDocumentLoaded(true);
      } else {
        alert(
          "Please upload a text-based file (.txt, .md, .json, .csv, .html, .xml)."
        );
      }
    },
    []
  );

  const handleRemoveDocument = useCallback(() => {
    setDocumentContent("");
    setDocumentName("");
    setIsDocumentLoaded(false);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  }, []);

  return (
    <main className="flex-1 flex flex-col items-center justify-center p-6">
      <div className="w-full max-w-2xl space-y-6">
        <div className="text-center space-y-2">
          <h1 className="text-3xl font-bold">Voice Document Chat</h1>
          <p className="text-gray-400">
            Upload a document and have a voice conversation about it.
          </p>
        </div>

        {/* Step 1: Upload Document */}
        <div className="bg-gray-800 rounded-xl p-6 space-y-4">
          <h2 className="text-lg font-semibold">
            {isDocumentLoaded ? "Document Loaded" : "1. Upload Your Document"}
          </h2>

          {!isDocumentLoaded ? (
            <label className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed border-gray-600 rounded-lg cursor-pointer hover:border-gray-400 transition-colors">
              <div className="text-center">
                <p className="text-gray-400 text-sm">
                  Click to upload a document
                </p>
                <p className="text-gray-500 text-xs mt-1">
                  .txt, .md, .json, .csv, .html, .xml
                </p>
              </div>
              <input
                ref={fileInputRef}
                type="file"
                className="hidden"
                accept=".txt,.md,.json,.csv,.html,.xml"
                onChange={handleFileUpload}
              />
            </label>
          ) : (
            <div className="flex items-center justify-between bg-gray-700 rounded-lg px-4 py-3">
              <div>
                <p className="font-medium">{documentName}</p>
                <p className="text-xs text-gray-400">
                  {documentContent.length.toLocaleString()} characters
                </p>
              </div>
              <button
                onClick={handleRemoveDocument}
                className="text-red-400 hover:text-red-300 text-sm cursor-pointer"
              >
                Remove
              </button>
            </div>
          )}
        </div>

        {/* Step 2: Voice Chat */}
        {isDocumentLoaded && (
          <div className="bg-gray-800 rounded-xl p-6 space-y-4">
            <h2 className="text-lg font-semibold">
              2. Start Voice Conversation
            </h2>
            <VocalBridgeProvider
              options={{ auth: { tokenUrl: "/api/voice-token" } }}
            >
              <VoiceChat
                documentContent={documentContent}
                documentName={documentName}
              />
            </VocalBridgeProvider>
          </div>
        )}
      </div>
    </main>
  );
}
