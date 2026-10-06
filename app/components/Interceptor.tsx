export function Interceptor({ interceptorValue, children }) {
  return (
    <div data-interceptor={`${interceptorValue}`}>
      <div className="">{children}</div>
    </div>
  );
}
