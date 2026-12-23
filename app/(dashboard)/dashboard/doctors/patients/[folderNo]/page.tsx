// The folder is drawn by the layout, which reads the folder number from the address.
// This file makes the dynamic route exist and rejects folder numbers that look wrong.

import { notFound } from "next/navigation";

type Props = { params: Promise<{ folderNo: string }> };

export default async function FolderRoutePage({ params }: Props) {
  const { folderNo } = await params;

  let value = folderNo;
  try {
    value = decodeURIComponent(folderNo);
  } catch {
    notFound();
  }
  if (!/^[A-Za-z0-9-]{3,32}$/.test(value)) notFound();

  return null;
}
