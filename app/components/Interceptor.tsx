import { JSX } from "react/jsx-runtime";

export function Interceptor({
  interceptorValue,
  children
}: {
  interceptorValue: string;
  children: JSX.Element;
}) {
  return (
    <div data-interceptor={`${interceptorValue}`}>
      <div className="">{children}</div>
    </div>
  );
}
