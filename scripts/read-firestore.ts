type FirestoreValue = {
  stringValue?: string;
  timestampValue?: string;
  integerValue?: string;
  doubleValue?: number;
  booleanValue?: boolean;
  nullValue?: null;
  arrayValue?: { values?: FirestoreValue[] };
  mapValue?: { fields?: Record<string, FirestoreValue> };
};

function unpackValue(value: FirestoreValue): unknown {
  if (value.mapValue) {
    return Object.fromEntries(
      Object.entries(value.mapValue.fields ?? {}).map(([key, field]) => [key, unpackValue(field)]),
    );
  }

  if (value.arrayValue) {
    return (value.arrayValue.values ?? []).map(unpackValue);
  }

  return value.stringValue ?? value.timestampValue ?? value.integerValue ??
    (value.doubleValue === undefined ? value.booleanValue ?? null : String(value.doubleValue));
}

export async function readFirestoreSnapshot() {
  const projectId = process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID;
  if (!projectId) {
    throw new Error("Set the original NEXT_PUBLIC_FIREBASE_PROJECT_ID for the import.");
  }

  const accessToken = process.env.FIRESTORE_MIGRATION_ACCESS_TOKEN?.trim();
  if (!accessToken) {
    throw new Error("Authorize Google Cloud and provide FIRESTORE_MIGRATION_ACCESS_TOKEN for the import.");
  }

  const documentUrl = new URL(
    `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(projectId)}/databases/(default)/documents/portfolios/default`,
  );
  const documentResponse = await fetch(documentUrl, {
    redirect: "error",
    headers: { Authorization: `Bearer ${accessToken}` },
  });
  if (documentResponse.status === 403) {
    throw new Error("The signed-in Google account needs permission to read the original Firestore project.");
  }
  if (!documentResponse.ok) {
    throw new Error(`Could not read the Firestore portfolio (HTTP ${documentResponse.status}).`);
  }

  const { fields } = (await documentResponse.json()) as { fields?: Record<string, FirestoreValue> };
  if (!fields?.values) {
    throw new Error("The Firestore document does not contain a portfolio snapshot.");
  }

  return {
    values: unpackValue(fields.values),
    updatedAt: fields.updatedAt ? unpackValue(fields.updatedAt) : null,
  };
}
