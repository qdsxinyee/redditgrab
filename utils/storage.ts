import { storage, type WxtStorageItem } from "#imports";

/**
 * Offscreen documents (and some other restricted extension contexts) don't have
 * access to the chrome.storage API. `wxt/storage`'s `defineItem` schedules an
 * async initialization that calls `browser.storage.*`, which throws in those
 * contexts and produces an uncaught rejection.
 *
 * We detect storage availability at module load and provide a dummy item that
 * always returns the fallback value when storage is unavailable. This lets code
 * that transitively imports this file (like the offscreen document's download
 * helpers) load without crashing.
 */
const isStorageAvailable =
  typeof browser !== "undefined" &&
  browser.runtime != null &&
  browser.storage != null;

function defineStorageItem<TValue>(
  key: `local:${string}`,
  options: { fallback: TValue },
): WxtStorageItem<TValue, Record<string, unknown>> {
  if (isStorageAvailable) {
    return storage.defineItem(key, options);
  }

  return {
    key,
    get defaultValue() {
      return options.fallback;
    },
    get fallback() {
      return options.fallback;
    },
    getValue: async () => options.fallback,
    getMeta: async () => ({}),
    setValue: async () => {},
    setMeta: async () => {},
    removeValue: async () => {},
    removeMeta: async () => {},
    watch: () => () => {},
    migrate: async () => {},
  } as WxtStorageItem<TValue, Record<string, unknown>>;
}

export const folderDestination = defineStorageItem("local:folderDestination", {
  fallback: "Reddit Downloads/{subreddit}",
});

export const filenamePattern = defineStorageItem("local:filenamePattern", {
  fallback: "{subreddit}_{timestamp}_{filename}",
});

export const processedPostIds = defineStorageItem("local:processedPostIds", {
  fallback: [] as string[],
});

/** Append a post id to the processed list (no-op if already present). */
export const addProcessedPostId = async (id: string) => {
  const current = await processedPostIds.getValue();
  if (current.includes(id)) return;
  await processedPostIds.setValue([...current, id]);
};

export const useGalleryFolders = defineStorageItem("local:useGalleryFolders", {
  fallback: false,
});

export const addTitleToImages = defineStorageItem("local:addTitleToImages", {
  fallback: false,
});

export const addTitleToVideos = defineStorageItem("local:addTitleToVideos", {
  fallback: false,
});

export const useDateRange = defineStorageItem("local:useDateRange", {
  fallback: false,
});

export const dateRangeStart = defineStorageItem("local:dateRangeStart", {
  fallback: "",
});

export const dateRangeEnd = defineStorageItem("local:dateRangeEnd", {
  fallback: "",
});

export const darkMode = defineStorageItem("local:darkMode", {
  fallback: false,
});

export const showDownloadedMarkers = defineStorageItem(
  "local:showDownloadedMarkers",
  { fallback: false },
);

export const markDownloadedAsVisited = defineStorageItem(
  "local:markDownloadedAsVisited",
  { fallback: false },
);
