import { algoliasearch } from "algoliasearch";
import dotenv from "dotenv";

dotenv.config({
  path: ".env.production",
});

const client = algoliasearch(process.env.NEXT_PUBLIC_ALGOLIA_APP_ID, process.env.ALGOLIA_API_KEY);

/** Algolia rejects records over 10,000 bytes; this leaves some room to spare. */
const MAX_RECORD_BYTES = 9_500;

const getSize = (value) => Buffer.byteLength(JSON.stringify(value));

/** Drops a record's last keywords, which are its least used words, until it fits in Algolia. */
function fitRecord(record) {
  const keywords = [...(record.keywords ?? [])];
  let size = getSize(record);
  while (size > MAX_RECORD_BYTES && keywords.length > 0) {
    size -= getSize(keywords.pop()) + 1; // The word and its comma
  }
  return { ...record, keywords };
}

fetch(`${process.env.NEXT_PUBLIC_WEBSITE_URL}/api/search`)
  .then((res) => res.json())
  .then((content) => {
    return client.saveObjects({
      indexName: process.env.NEXT_PUBLIC_ALGOLIA_INDEX_NAME,
      objects: content.map(fitRecord),
    });
  })
  .then(() => {
    console.log("Successfully indexed objects!");
  })
  .catch((err) => {
    console.error(err);
  });
