import { useEffect, useState } from "react";
import { getItems } from "../api/itemApi";
import { loadCachedItems, cacheItems } from "../cache/itemCache"
import type { Item } from "../types/Item";

export default function useItems() {

    const [items, setItems] = useState<Item[]>(loadCachedItems);
    const [areItemsLoadedFromServer, setItemsLoaded] = useState<boolean>(false);
    const [itemError, setError] = useState<string | undefined>(undefined);

    useEffect(() => {

        getItems().then(items => {
            setItems(items);
            cacheItems(items);
            setItemsLoaded(true);
        }).catch((error) => {
            if (error instanceof Error) setError(error.message);
        });

     }, []);

    return { items, areItemsLoadedFromServer, itemError }
}