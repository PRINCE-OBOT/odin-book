export function Interceptor({ interceptorValue, children }) {
  return (
    <div
      data-interceptor={`${interceptorValue}`}
      className="fixed inset-0 bg-black overflow-y-auto"
    >
      <div className="">{children}</div>
    </div>
  );
}
