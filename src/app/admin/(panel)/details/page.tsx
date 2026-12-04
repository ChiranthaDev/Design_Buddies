import { Editor } from "@/components/admin/editor";
import { requireAdmin } from "@/lib/auth";
import { getItem } from "@/lib/content";
import { detailsFields } from "@/lib/schema";

export default async function DetailsPage() {
  await requireAdmin();
  return (
    <div className="max-w-3xl">
      <h1 className="heading mb-2">Company details</h1>
      <p className="mb-6 text-muted">Anything left empty is hidden on the website.</p>
      <Editor
        collection={null}
        id={null}
        fields={detailsFields}
        initial={(await getItem("details", "main"))?.value ?? {}}
      />
    </div>
  );
}
