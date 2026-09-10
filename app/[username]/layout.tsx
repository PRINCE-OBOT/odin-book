export default function ProfileLayout({
  children,
  setting
}: {
  children: React.ReactNode;
  setting: React.ReactNode;
}) {
  return (
    <>
      {children}
      {setting}
    </>
  );
}
