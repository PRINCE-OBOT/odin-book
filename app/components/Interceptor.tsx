export function Interceptor({ interceptorValue, children }) {
  return (
    <div
      data-interceptor={`${interceptorValue}`}
      className="fixed inset-0 bg-black overflow-y-auto px-2"
    >
      <div className="">{children}</div>
    </div>
  );
}
