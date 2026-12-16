import { infiniteQueryOptions, queryOptions, skipToken } from "@tanstack/react-query";

import {
  type MakersMembersParams,
  memberApi,
  type SemesterMembersCondition,
  type SupportersMembersParams,
} from "./api";

type MemberListCondition<TParams> = Omit<TParams, "cursor">;

export const memberQueries = {
  all: () => ["member"] as const,
  lists: () => [...memberQueries.all(), "list"] as const,
  semesterList: (condition: MemberListCondition<SemesterMembersCondition>) =>
    infiniteQueryOptions({
      queryKey: [...memberQueries.lists(), "semester", condition],
      queryFn: ({ pageParam }) => memberApi.getSemesterMembers({ ...condition, cursor: pageParam }),
      initialPageParam: undefined as number | undefined,
      getNextPageParam: (lastPage) => (lastPage.hasNext ? lastPage.nextCursor : undefined),
    }),
  makersList: (condition: MemberListCondition<MakersMembersParams>) =>
    infiniteQueryOptions({
      queryKey: [...memberQueries.lists(), "makers", condition],
      queryFn: ({ pageParam }) => memberApi.getMakersMembers({ ...condition, cursor: pageParam }),
      initialPageParam: undefined as number | undefined,
      getNextPageParam: (lastPage) => (lastPage.hasNext ? lastPage.nextCursor : undefined),
    }),
  supportersList: (condition: MemberListCondition<SupportersMembersParams>) =>
    infiniteQueryOptions({
      queryKey: [...memberQueries.lists(), "supporters", condition],
      queryFn: ({ pageParam }) =>
        memberApi.getSupportersMembers({ ...condition, cursor: pageParam }),
      initialPageParam: undefined as number | undefined,
      getNextPageParam: (lastPage) => (lastPage.hasNext ? lastPage.nextCursor : undefined),
    }),
  details: () => [...memberQueries.all(), "detail"] as const,
  semesterDetail: (memberActivityId: number) =>
    queryOptions({
      queryKey: [...memberQueries.details(), "semester", memberActivityId],
      queryFn: () => memberApi.getSemesterMember(memberActivityId),
    }),
  makersDetail: (memberActivityId: number) =>
    queryOptions({
      queryKey: [...memberQueries.details(), "makers", memberActivityId],
      queryFn: () => memberApi.getMakersMember(memberActivityId),
    }),
  supportersDetail: (memberActivityId: number) =>
    queryOptions({
      queryKey: [...memberQueries.details(), "supporters", memberActivityId],
      queryFn: () => memberApi.getSupportersMember(memberActivityId),
    }),
  teams: (semesterId: number | null) =>
    queryOptions({
      queryKey: [...memberQueries.all(), "teams", semesterId],
      queryFn: semesterId == null ? skipToken : () => memberApi.getTeams(semesterId),
    }),
};

export const memberMutationKeys = {
  deleteMembers: () => [...memberQueries.all(), "deleteMembers"] as const,
};
