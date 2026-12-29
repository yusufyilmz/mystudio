const batchSize = 100;

export function* fileBatches(files: readonly string[]): Generator<string[]> {
  for (let start = 0; start < files.length; start += batchSize) {
    yield files.slice(start, start + batchSize);
  }
}
