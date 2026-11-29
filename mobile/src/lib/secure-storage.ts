import { z } from "zod";
export type SecureBackend = {
  get: (key: string) => Promise<string | null>;
  set: (key: string, value: string) => Promise<void>;
  remove: (key: string) => Promise<void>;
  id: () => string;
};
const manifest = z.object({
  generation: z.string().regex(/^[A-Za-z0-9-]+$/),
  count: z.number().int().min(1).max(128),
});
/** Publish a new manifest only after every protected chunk is durable. No plaintext fallback. */
export function createSecureStorage(backend: SecureBackend) {
  let queue = Promise.resolve();
  function serial<T>(work: () => Promise<T>): Promise<T> {
    const next = queue.then(work, work);
    queue = next.then(
      () => {},
      () => {},
    );
    return next;
  }
  const readManifest = async (key: string) => {
    const value = await backend.get(key);
    return value ? manifest.parse(JSON.parse(value)) : null;
  };
  const part = (key: string, generation: string, i: number) =>
    `${key}.${generation}.${i}`;
  return {
    getItem: (key: string) =>
      serial(async () => {
        const meta = await readManifest(key);
        if (!meta) return null;
        const chunks = await Promise.all(
          Array.from({ length: meta.count }, (_, i) =>
            backend.get(part(key, meta.generation, i)),
          ),
        );
        if (chunks.some((c) => c === null))
          throw new Error("Incomplete secure session");
        return chunks.join("");
      }),
    setItem: (key: string, value: string) =>
      serial(async () => {
        if (value.length > 64000) throw new Error("Session too large");
        const previous = await readManifest(key),
          generation = backend.id();
        const characters = Array.from(value);
        const count = Math.max(1, Math.ceil(characters.length / 500));
        try {
          for (let i = 0; i < count; i++)
            await backend.set(
              part(key, generation, i),
              characters.slice(i * 500, (i + 1) * 500).join(""),
            );
          await backend.set(key, JSON.stringify({ generation, count }));
        } catch (cause) {
          await Promise.all(
            Array.from({ length: count }, (_, i) =>
              backend.remove(part(key, generation, i)).catch(() => {}),
            ),
          );
          throw cause;
        }
        if (previous)
          await Promise.all(
            Array.from({ length: previous.count }, (_, i) =>
              backend.remove(part(key, previous.generation, i)).catch(() => {}),
            ),
          );
      }),
    removeItem: (key: string) =>
      serial(async () => {
        const previous = await readManifest(key);
        await backend.remove(key);
        if (previous)
          await Promise.all(
            Array.from({ length: previous.count }, (_, i) =>
              backend.remove(part(key, previous.generation, i)),
            ),
          );
      }),
  };
}
