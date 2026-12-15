import type * as Sentry from "@sentry/nextjs";

type DataCollection = NonNullable<NonNullable<Parameters<typeof Sentry.init>[0]>["dataCollection"]>;

const sensitiveKeys = { deny: ["forwarded", "-ip", "remote-", "via", "-user"] };

// Keeps user info, cookies, HTTP bodies, DB queries and GenAI inputs/outputs out of error reports.
export const dataCollection: DataCollection = {
  userInfo: false,
  cookies: false,
  httpHeaders: { request: sensitiveKeys, response: sensitiveKeys },
  httpBodies: [],
  urlQueryParams: sensitiveKeys,
  genAI: { inputs: false, outputs: false },
  databaseQueryData: false,
  queues: false,
  graphQL: { document: false, variables: false },
};
