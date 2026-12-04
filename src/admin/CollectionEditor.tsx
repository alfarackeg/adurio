"use client";

import { useRouter } from "next/navigation";
import { collections, type CollectionKey, type FieldDef } from "./collections";
import { ActionForm, ColorInput, ConfirmAction, Details, ImageInput, LocalizedInput, Select, SortableList, TextArea, TextInput, Toggle } from "./ui";
import { useAT } from "./client-i18n";
import { deleteCollectionItem, reorderCollection, saveCollectionItem } from "@/app/admin/_actions/collections";

type Item = { id: string } & Record<string, unknown>;

export function CollectionEditor({ collection, items, addLabel = "Add new" }: { collection: CollectionKey; items: Item[]; addLabel?: string }) {
  const t = useAT();
  const router = useRouter();
  const def = collections[collection];
  const title = (item: Item) => {
    const v = item[`${def.titleField}Ar`] ?? item[def.titleField];
    return (typeof v === "string" && v) || t("Untitled");
  };
  const status = (item: Item) =>
    "active" in item && item.active === false ? t("Hidden") : "approved" in item ? (item.approved ? t("Approved") : t("Hidden")) : "";

  const renderItem = (item: Item) => (
    <Details
      summary={
        <span className="flex items-center gap-3">
          {typeof item.image === "string" && item.image && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={item.image} alt="" className="size-10 rounded object-cover" />
          )}
          {typeof item.url === "string" && item.url && def.model === "socialImage" && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={item.url} alt="" className="size-10 rounded object-cover" />
          )}
          <span className="truncate font-semibold">{title(item)}</span>
          {status(item) && <span className="rounded-pill bg-muted px-2 text-xs">{status(item)}</span>}
        </span>
      }
    >
      <ItemForm collection={collection} item={item} onSaved={() => router.refresh()} />
      <div className="mt-3 border-t border-line pt-3">
        <ConfirmAction action={deleteCollectionItem} fields={{ _collection: collection, id: item.id }} label="Delete" />
      </div>
    </Details>
  );

  return (
    <div className="space-y-3">
      {items.length === 0 && <p className="text-sm text-ink-muted">{t("No items yet.")}</p>}
      {def.sortable ? (
        <SortableList items={items} render={renderItem} onReorder={async (ids) => { await reorderCollection(collection, ids); }} />
      ) : (
        <ul className="space-y-2">
          {items.map((item) => <li key={item.id} className="rounded-md border border-line bg-surface p-3">{renderItem(item)}</li>)}
        </ul>
      )}
      <div className="rounded-md border border-dashed border-primary/40 bg-primary-soft/30 p-3">
        <Details summary={<span className="font-semibold text-primary">+ {t(addLabel)}</span>}>
          <ItemForm collection={collection} onSaved={() => router.refresh()} reset />
        </Details>
      </div>
    </div>
  );
}

function ItemForm({ collection, item, onSaved, reset }: { collection: CollectionKey; item?: Item; onSaved: () => void; reset?: boolean }) {
  const def = collections[collection];
  return (
    <ActionForm action={saveCollectionItem} onSuccess={onSaved} resetOnSuccess={reset}>
      <input type="hidden" name="_collection" value={collection} />
      {item && <input type="hidden" name="id" value={item.id} />}
      <div className="grid gap-4">
        {def.fields.map((f) => <FieldFor key={f.name} f={f} item={item} />)}
      </div>
    </ActionForm>
  );
}

function FieldFor({ f, item }: { f: FieldDef; item?: Item }) {
  const v = (k: string) => (item?.[k] as string | number | boolean | null | undefined) ?? undefined;
  switch (f.type) {
    case "localized":
    case "localizedMultiline":
    case "localizedMarkdown":
      return (
        <LocalizedInput
          label={f.label}
          name={f.name}
          hint={f.hint}
          multiline={f.type !== "localized"}
          markdown={f.type === "localizedMarkdown"}
          values={{ ar: v(`${f.name}Ar`) as string, en: v(`${f.name}En`) as string }}
        />
      );
    case "textarea":
      return <TextArea label={f.label} name={f.name} defaultValue={v(f.name) as string} hint={f.hint} required={f.required} />;
    case "number":
      return <TextInput label={f.label} name={f.name} type="number" inputMode="numeric" defaultValue={v(f.name) as number} hint={f.hint} dir="ltr" />;
    case "toggle":
      return <Toggle label={f.label} name={f.name} defaultChecked={item ? Boolean(v(f.name)) : f.default} hint={f.hint} />;
    case "color":
      return <ColorInput label={f.label} name={f.name} defaultValue={(v(f.name) as string) || f.default} />;
    case "image":
      return <ImageInput label={f.label} name={f.name} defaultValue={v(f.name) as string} hint={f.hint} />;
    case "video":
      return <ImageInput label={f.label} name={f.name} defaultValue={v(f.name) as string} kind="video" hint={f.hint} />;
    case "select":
      return <Select label={f.label} name={f.name} defaultValue={(v(f.name) as string) ?? f.default} options={f.options} />;
    default:
      return <TextInput label={f.label} name={f.name} defaultValue={v(f.name) as string} hint={f.hint} required={f.required} dir={f.dir} />;
  }
}
