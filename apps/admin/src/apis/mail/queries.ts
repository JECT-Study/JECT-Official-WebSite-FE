import { infiniteQueryOptions } from "@tanstack/react-query";

import { mailApi, type MailTemplatesParams } from "./api";

export const mailQueries = {
  all: () => ["mail"] as const,
  templates: () => [...mailQueries.all(), "template"] as const,
  templateLists: () => [...mailQueries.templates(), "list"] as const,
  templateList: (condition: Omit<MailTemplatesParams, "cursor">) =>
    infiniteQueryOptions({
      queryKey: [...mailQueries.templateLists(), condition],
      queryFn: ({ pageParam }) => mailApi.getTemplates({ ...condition, cursor: pageParam }),
      initialPageParam: undefined as number | undefined,
      getNextPageParam: (lastPage) => (lastPage.hasNext ? lastPage.nextCursor : undefined),
    }),
};
