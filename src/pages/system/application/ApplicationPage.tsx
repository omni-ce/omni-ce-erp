import GuardLayout from "@/components/GuardLayout";

interface Props {
  ruleKey: string;
}
export default function ApplicationPage({ ruleKey }: Props) {
  return (
    <GuardLayout
      ruleKey={ruleKey}
      title={{
        id: "Aplikasi",
        en: "Application",
      }}
      subtitle={{
        id: "ini adalah halaman setup aplikasi",
        en: "this is application setup page",
      }}
    >
      <h1>This is Content of Application</h1>
    </GuardLayout>
  );
}
