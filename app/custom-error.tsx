"use client";
import { catchError, type ErrorInfo } from "next/error";

function ErrorFallback(props: { title: string }, { error, retry }: ErrorInfo) {
  return (
    <div className="flex justify-center flex-col items-center gap-y-4 pt-10">
      <p className="text-black font-bold text-2xl text-center">{props.title}</p>
      <h1>{error instanceof Error ? error.message : "Something went wrong"}</h1>
      <button
        className="text-black font-bold p-2 bg-pri rounded-2xl"
        onClick={() => retry()}
      >
        Retry
      </button>
    </div>
  );
}

export const ErrorBoundary = catchError(ErrorFallback);
