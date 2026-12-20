"use server";

import { portfolioFieldsSchema, savePortfolio } from "../server/portfolio-store";
import { getOwnerSession } from "../server/session";

export async function saveSnapshot(input: unknown) {
  const values = portfolioFieldsSchema.safeParse(input);
  if (!values.success) {
    return { error: "The portfolio contains invalid fields." };
  }

  try {
    const session = await getOwnerSession();
    if (!session) {
      return { error: "Your session expired. Sign in again to save." };
    }

    return { snapshot: await savePortfolio(session.user.id, values.data) };
  } catch {
    console.error("Could not save the portfolio snapshot.");
    return { error: "Could not save the portfolio to PostgreSQL." };
  }
}
