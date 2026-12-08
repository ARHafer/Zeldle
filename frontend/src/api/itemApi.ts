import type { Item } from "../types/Item";
import type { ProblemDetail } from "../types/ProblemDetail";

export async function getItems(): Promise<Item[]> {

    const BACKEND_URL = import.meta.env.VITE_BACKEND_URL;
    const response = await fetch(`${BACKEND_URL}/items`);

    if (!response.ok) {
        const error: ProblemDetail = await response.json();
        console.error(error.title + " | " + error.detail);

        throw new Error(error.title + "\n" + error.detail);
    }

    return response.json();
}