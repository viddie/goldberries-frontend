import { useMutation, useQuery, useQueryClient } from "react-query";
import { toast } from "react-toastify";

import {
  deleteCampaign,
  deleteChallenge,
  deleteMap,
  fetchAccount,
  fetchAllAccounts,
  fetchDevAccountOverride,
  postCampaign,
  postChallenge,
  postMap,
  postAccount,
  fetchAllPlayers,
  fetchAllPlayerClaims,
  fetchStatsVerifierTools,
  postSubmission,
  fetchRecentSubmissions,
  deleteSubmission,
  fetchSubmission,
  fetchCampaign,
  fetchChallenge,
  fetchMap,
  fetchPlayer,
  fetchPlayerStats,
  fetchPlayerTagStats,
  fetchPlayerYearlyRecap,
  fetchPlayerYearlyRecapFirstClears,
  fetchAllDifficulties,
  fetchCampaignView,
  deleteAccount,
  deleteOwnAccount,
  claimPlayer,
  fetchChangelog,
  registerEmail,
  forgotPasswordRequest,
  forgotPasswordVerify,
  verifyEmail,
  fetchSearch,
  fetchSearchAbbreviations,
  postSearchAbbreviations,
  deleteSearchAbbreviations,
  fetchSubmissionQueue,
  fetchSubmissionQueueInspect,
  fetchRejectedMapList,
  fetchPlayerList,
  postPlayer,
  deleteChangelogEntry,
  fetchLogs,
  deleteLogEntry,
  deletePlayer,
  fetchSuggestions,
  fetchLastPlacementSuggestion,
  postSuggestion,
  postSuggestionVote,
  deleteSuggestion,
  deleteSuggestionVote,
  fetchSuggestion,
  fetchGoldenList,
  fetchAllChallengesInMap,
  fetchShowcaseSubmissions,
  fetchPlayerSubmissions,
  postShowcase,
  postChallengeMerge,
  postChallengeSplit,
  postChallengeMarkPersonal,
  postChallengesMassEdit,
  fetchCampaignViewPlayer,
  fetchAllObjectives,
  fetchObjectiveSubmissionCount,
  fetchModInfo,
  fetchStatsGlobal,
  fetchStatsMonthlyRecap,
  fetchStatsPlayerTierClearCounts,
  fetchStatsMonthlyTierClears,
  massVerifySubmissions,
  postVerificationNotice,
  deleteVerificationNotice,
  fetchStatsMostGoldened,
  fetchStatsMisc,
  fetchStatsCollectibleCounts,
  fetchTopGoldenList,
  fetchServerSettings,
  postServerSettings,
  fetchAdminAction,
  fetchAllCampaigns,
  fetchAllMapsInCampaign,
  fetchAllChallengesInCampaign,
  fetchTrafficStatsGlobal,
  fetchTrafficStatsGlobalRequests,
  fetchCampaignsPaginated,
  fetchVerifierStats,
  fetchRejectedChallenges,
  postUploadFile,
  fetchPost,
  postPost,
  fetchPostPaginated,
  deletePost,
  fetchAdjacentPosts,
  fetchBadgePlayers,
  fetchBadges,
  fetchBadge,
  postBadge,
  deleteBadge,
  postBadgePlayer,
  deleteBadgePlayer,
  fetchModDirectDownloadLink,
  fetchApiKeys,
  postApiKey,
  deleteApiKey,
  postReport,
  fetchChallengeLikes,
  postChallengeLike,
  deleteChallengeLike,
  fetchPlayerLikes,
  fetchCampaignData,
  fetchMapData,
  fetchProcessCampaign,
  fetchProcessGbCampaign,
  fetchTempData,
  fetchTempMapData,
  postCampaignData,
  postMapData,
  postMapDataBin,
  deleteCampaignData,
  deleteMapData,
  fetchStampSubmission,
  fetchStampSubmissionsForPlayer,
  postStampSubmission,
  deleteStampSubmission,
  fetchTagTree,
  fetchTag,
  postTag,
  deleteTag,
  clearTagAssignments,
  fetchTagCategories,
  postTagCategory,
  deleteTagCategory,
  fetchTagAssignment,
  fetchMapTagAssignments,
  postTagAssignment,
  deleteTagAssignment,
  fetchChallengeTagCounts,
  fetchChallengeTagPlayers,
  fetchDiscovery,
  fetchUntaggedChallengeIds,
  fetchOnlinePlayers,
  fetchTwitchLiveStatus,
} from "../util/api";
import { errorToast } from "../util/util";

import { useAuth } from "./AuthProvider";

export function invalidateJointQueries(queryClient) {
  queryClient.invalidateQueries(["submission_queue"]);
  queryClient.invalidateQueries(["manage_challenges"]);
  queryClient.invalidateQueries(["overall_stats"]);
  queryClient.invalidateQueries(["recent_submissions"]);
  queryClient.invalidateQueries(["discovery"]);
  queryClient.invalidateQueries(["player_tag_stats"]);
}

export function getQueryData(query) {
  return query.data?.data ?? query.data ?? null;
}

//#region == GET ==
export function useGetGoldenList(type, id = null, include_archived = false, include_arbitrary = false) {
  return useQuery({
    queryKey: ["goldenList", type, id, include_arbitrary, include_archived],
    queryFn: () =>
      fetchGoldenList(type, id, { include_arbitrary: include_arbitrary, include_archived: include_archived }),
    onError: errorToast,
  });
}

export function useGetAllCampaigns(empty, rejected) {
  return useQuery({
    queryKey: ["all_campaigns", empty, rejected],
    queryFn: () => fetchAllCampaigns(empty, rejected),
    onError: errorToast,
  });
}
export function useGetAllMapsInCampaign(campaignId) {
  return useQuery({
    queryKey: ["all_maps", campaignId],
    queryFn: () => fetchAllMapsInCampaign(campaignId),
    onError: errorToast,
    enabled: !!campaignId,
  });
}
export function useGetAllChallengesInMap(mapId) {
  return useQuery({
    queryKey: ["all_challenges", mapId],
    queryFn: () => fetchAllChallengesInMap(mapId),
    onError: errorToast,
    enabled: !!mapId,
  });
}
export function useGetAllChallengesInCampaign(campaignId) {
  return useQuery({
    queryKey: ["all_challenges_campaign", campaignId],
    queryFn: () => fetchAllChallengesInCampaign(campaignId),
    onError: errorToast,
    enabled: !!campaignId,
  });
}
export function useGetManageChallenges(page, perPage, search) {
  return useQuery({
    queryKey: ["manage_challenges", page, perPage, search],
    queryFn: () => fetchCampaignsPaginated(page, perPage, search),
  });
}

export function useGetAllPlayerClaims() {
  return useQuery({
    queryKey: ["accounts_player_claims"],
    queryFn: () => fetchAllPlayerClaims(),
    onError: errorToast,
  });
}

export function useGetAllAccounts() {
  return useQuery({
    queryKey: ["all_accounts"],
    queryFn: () => fetchAllAccounts(),
    onError: errorToast,
  });
}

export function useGetDevAccountOverride(props = {}) {
  return useQuery({
    queryKey: ["dev_account_override"],
    queryFn: () => fetchDevAccountOverride(),
    onError: errorToast,
    ...props,
  });
}

export function useGetAccount(id, props = {}) {
  return useQuery({
    queryKey: ["account", id],
    queryFn: () => fetchAccount(id),
    onError: errorToast,
    ...props,
  });
}

export function useGetAllPlayers() {
  return useQuery({
    queryKey: ["all_players"],
    queryFn: () => fetchAllPlayers(),
    onError: errorToast,
  });
}

export function useGetStatsVerifierTools(verifier = false) {
  return useQuery({
    queryKey: ["overall_stats", verifier ? "verifier" : "overall"],
    queryFn: () => fetchStatsVerifierTools(verifier),
    onError: errorToast,
  });
}

export function useGetVerifierStats() {
  return useQuery({
    queryKey: ["verifier_stats"],
    queryFn: () => fetchVerifierStats(),
    onError: errorToast,
  });
}

export function useGetPlayerStats(id) {
  return useQuery({
    queryKey: ["player_stats", id],
    queryFn: () => fetchPlayerStats(id),
    onError: errorToast,
  });
}
export function useGetPlayerTagStats(id) {
  return useQuery({
    queryKey: ["player_tag_stats", id],
    queryFn: () => fetchPlayerTagStats(id),
    onError: errorToast,
  });
}
export function useGetPlayerYearlyRecap(id, year = null) {
  return useQuery({
    queryKey: ["player_yearly_recap", id, year],
    queryFn: () => fetchPlayerYearlyRecap(id, year),
    onError: errorToast,
    keepPreviousData: true,
  });
}
export function useGetPlayerYearlyRecapFirstClears(id, year, enabled = true) {
  return useQuery({
    queryKey: ["player_yearly_recap_first_clears", id, year],
    queryFn: () => fetchPlayerYearlyRecapFirstClears(id, year),
    onError: errorToast,
    enabled: enabled,
  });
}

export function useGetCampaign(id, maps = true, challenges = true, submission = true) {
  return useQuery({
    queryKey: ["campaign", id, maps, challenges, submission],
    queryFn: () => fetchCampaign(id, maps, challenges, submission),
    onError: errorToast,
  });
}

export function useGetCampaignView(id) {
  return useQuery({
    queryKey: ["campaign_view", id],
    queryFn: () => fetchCampaignView(id),
    onError: errorToast,
  });
}
export function useGetCampaignViewPlayer(id, playerId) {
  return useQuery({
    queryKey: ["campaign_view_player", id, playerId],
    queryFn: () => fetchCampaignViewPlayer(id, playerId),
    onError: errorToast,
  });
}

export function useGetMap(id) {
  return useQuery({
    queryKey: ["map", id],
    queryFn: () => fetchMap(id),
    onError: errorToast,
  });
}

export function useGetRejectedMapList() {
  return useQuery({
    queryKey: ["rejected_map_list"],
    queryFn: () => fetchRejectedMapList(),
    onError: errorToast,
  });
}
export function useGetRejectedChallenges() {
  return useQuery({
    queryKey: ["rejected_challenges"],
    queryFn: () => fetchRejectedChallenges(),
    onError: errorToast,
  });
}

export function useGetChallengesInMap(id) {
  return useQuery({
    queryKey: ["all_challenges", id],
    queryFn: () => fetchAllChallengesInMap(id),
    onError: errorToast,
  });
}

export function useGetChallenge(id, onError) {
  return useQuery({
    queryKey: ["challenge", id],
    queryFn: () => fetchChallenge(id),
    onError: onError ?? errorToast,
    enabled: !!id,
  });
}

export function useGetSubmission(id) {
  return useQuery({
    queryKey: ["submission", id],
    queryFn: () => fetchSubmission(id),
    onError: errorToast,
  });
}

export function useGetSubmissionQueue() {
  return useQuery({
    queryKey: ["submission_queue"],
    queryFn: () => fetchSubmissionQueue(),
    onError: errorToast,
    refetchInterval: 5 * 1000,
  });
}

export function useGetSubmissionQueueInspect(id) {
  return useQuery({
    queryKey: ["submission_queue_inspect", id],
    queryFn: () => fetchSubmissionQueueInspect(id),
    onError: errorToast,
    enabled: !!id,
  });
}

export function useGetPlayer(id, onError) {
  return useQuery({
    queryKey: ["player", id],
    queryFn: () => fetchPlayer(id),
    onError: onError ?? errorToast,
  });
}

export function useGetPlayerSubmissions(id, archived = false, arbitrary = false) {
  return useQuery({
    queryKey: ["player_submissions", id, archived, arbitrary],
    queryFn: () => fetchPlayerSubmissions(id, archived, arbitrary),
    onError: errorToast,
  });
}

export function useGetVerifierList() {
  return useQuery({
    queryKey: ["player_list", "helper"],
    queryFn: () => fetchPlayerList("helper"),
    onError: errorToast,
  });
}

export function useGetObjectives() {
  return useQuery({
    queryKey: ["objectives"],
    queryFn: () => fetchAllObjectives(),
    onError: errorToast,
  });
}
export function useGetObjectiveSubmissionCount(type = null, id = null) {
  return useQuery({
    queryKey: ["objective_sub_count", type, id],
    queryFn: () => fetchObjectiveSubmissionCount(type, id),
    onError: errorToast,
  });
}

export function useGetChangelog(type, id, disabled) {
  return useQuery({
    queryKey: ["change_log", type, id],
    queryFn: () => fetchChangelog(type, id),
    onError: errorToast,
    enabled: !disabled,
  });
}

export function useGetRecentSubmissions(
  verified,
  page,
  perPage,
  search = null,
  playerId = null,
  challengeId = null,
) {
  return useQuery({
    queryKey: ["recent_submissions", verified, page, perPage, search, playerId, challengeId],
    queryFn: () => fetchRecentSubmissions(verified, page, perPage, search, playerId, challengeId),
    onError: errorToast,
  });
}

export function useGetShowcaseSubmissions(playerId) {
  return useQuery({
    queryKey: ["showcase_submissions", playerId],
    queryFn: () => fetchShowcaseSubmissions(playerId),
    onError: errorToast,
    enabled: !!playerId,
  });
}

export function useGetAllDifficulties() {
  return useQuery({
    queryKey: ["all_difficulties"],
    queryFn: () => fetchAllDifficulties(),
    onError: errorToast,
  });
}

export function useGetTopGoldenList(type, id, filter, highlightPlayerId = null) {
  return useQuery({
    queryKey: ["top_golden_list", type, id, filter, highlightPlayerId],
    queryFn: () => fetchTopGoldenList(type, id, filter, highlightPlayerId),
  });
}

export function useSearch(search, searchIn = null, enabled = true) {
  if (searchIn === null) {
    searchIn = ["players", "campaigns", "maps", "authors"];
  }
  return useQuery({
    queryKey: ["search", search, searchIn],
    queryFn: () => fetchSearch(search, searchIn),
    onError: errorToast,
    enabled: enabled,
  });
}

export function useGetLogs(page, perPage, level, topic, search, start_date, end_date) {
  return useQuery({
    queryKey: ["logs", page, perPage, level, topic, search, start_date, end_date],
    queryFn: () => fetchLogs(page, perPage, level, topic, search, start_date, end_date),
    onError: errorToast,
  });
}

export function useGetSuggestions(
  page,
  perPage,
  expired = null,
  challengeId = null,
  type = "all",
  search = null,
) {
  return useQuery({
    queryKey: ["suggestions", page, perPage, expired, challengeId, type, search],
    queryFn: () => fetchSuggestions(page, perPage, expired, challengeId, type, search),
    onError: errorToast,
    refetchInterval: 15 * 1000,
  });
}
export function useGetSuggestion(id) {
  return useQuery({
    queryKey: ["suggestion", id],
    queryFn: () => fetchSuggestion(id),
    onError: errorToast,
    refetchInterval: 5 * 1000,
  });
}
export function useGetLastPlacementSuggestion(challengeId) {
  return useQuery({
    queryKey: ["last_placement_suggestion", challengeId],
    queryFn: () => fetchLastPlacementSuggestion(challengeId),
    onError: errorToast,
    enabled: !!challengeId,
    staleTime: 0,
  });
}

//type: all, monthly_recap
export function useGetStatsGlobal(month = null) {
  return useQuery({
    queryKey: ["stats_global", month],
    queryFn: () => fetchStatsGlobal(month),
    onError: errorToast,
  });
}
export function useGetStatsMonthlyRecap(month, allClearsTierSort = null, firstClearsTierSort = null) {
  return useQuery({
    queryKey: ["stats_monthly_recap", month, allClearsTierSort, firstClearsTierSort],
    queryFn: () => fetchStatsMonthlyRecap(month, allClearsTierSort, firstClearsTierSort),
    onError: errorToast,
  });
}
export function useGetStatsMonthlyTierClears() {
  return useQuery({
    queryKey: ["stats_monthly_tier_clears"],
    queryFn: () => fetchStatsMonthlyTierClears(),
    onError: errorToast,
  });
}
export function useGetStatsPlayerTierClearCounts(groupBy = null) {
  return useQuery({
    queryKey: ["stats_player_tier_clear_counts", groupBy],
    queryFn: () => fetchStatsPlayerTierClearCounts(groupBy),
    onError: errorToast,
  });
}
export function useGetStatsMostGoldened(date = null) {
  return useQuery({
    queryKey: ["stats_most_goldened", date],
    queryFn: () => fetchStatsMostGoldened(date),
    onError: errorToast,
  });
}
export function useGetStatsMisc() {
  return useQuery({
    queryKey: ["stats_misc"],
    queryFn: () => fetchStatsMisc(),
    onError: errorToast,
  });
}
export function useGetStatsCollectibleCounts() {
  return useQuery({
    queryKey: ["stats_collectible_counts"],
    queryFn: () => fetchStatsCollectibleCounts(),
    onError: errorToast,
  });
}

export function useGetModInfo(onSuccess, onError) {
  return useMutation({
    mutationFn: (url) => fetchModInfo(url),
    onSuccess: (response, url) => {
      if (onSuccess) onSuccess(response.data);
    },
    onError: onError ?? errorToast,
  });
}

export function useGetModDirectDownloadLink(onSuccess, onError) {
  return useMutation({
    mutationFn: (url) => fetchModDirectDownloadLink(url),
    onSuccess: (response, url) => {
      if (onSuccess) onSuccess(response.data);
    },
    onError: onError ?? errorToast,
  });
}

export function useGetServerSettings() {
  return useQuery({
    queryKey: ["server_settings"],
    queryFn: () => fetchServerSettings(),
    onError: errorToast,
    refetchInterval: 1000 * 60 * 5, // 5 minutes
  });
}

export function useGetBadges() {
  return useQuery({
    queryKey: ["all_badges"],
    queryFn: () => fetchBadges(),
    onError: errorToast,
  });
}
export function useGetBadge(badgeId) {
  return useQuery({
    queryKey: ["badges", badgeId],
    queryFn: () => fetchBadge(badgeId),
    onError: errorToast,
    staleTime: 0,
    cacheTime: 0,
    enabled: badgeId !== null,
  });
}
export function useGetBadgePlayers(badgeId) {
  return useQuery({
    queryKey: ["badge_players", badgeId],
    queryFn: () => fetchBadgePlayers(badgeId),
    onError: errorToast,
  });
}

export function useGetCampaignData(id) {
  return useQuery({
    queryKey: ["campaign_data", id],
    queryFn: () => fetchCampaignData(id),
    retry: false,
    enabled: !!id,
  });
}
export function useGetMapData(id, { campaignId, binPath, checkExists } = {}) {
  return useQuery({
    queryKey: ["map_data", id, campaignId, binPath, checkExists],
    queryFn: () => fetchMapData(id, { campaignId, binPath, checkExists }),
    onError: checkExists ? undefined : errorToast,
    enabled: !!(id || binPath),
  });
}
// Only the names, positions, sizes, colors and solid tiles of the rooms. Errors are not toasted, since not every map has map data
export function useGetMapRooms(id) {
  return useQuery({
    queryKey: ["map_rooms", id],
    queryFn: () => fetchMapData(id, { roomsOnly: true }),
    enabled: !!id,
  });
}
export function useCheckMapDataExists(id) {
  return useQuery({
    queryKey: ["map_data_exists", id],
    queryFn: () => fetchMapData(id, { checkExists: true }),
    enabled: !!id,
    retry: false,
  });
}

export function useGetStampSubmission(id) {
  return useQuery({
    queryKey: ["stamp_submission", id],
    queryFn: () => fetchStampSubmission(id),
    onError: errorToast,
  });
}
export function useGetStampSubmissionsForPlayer(playerId) {
  return useQuery({
    queryKey: ["stamp_submissions_for_player", playerId],
    queryFn: () => fetchStampSubmissionsForPlayer(playerId),
    onError: errorToast,
    enabled: !!playerId,
  });
}

//#endregion

//#region == POST ==
export function usePostCampaign(onSuccess) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (campaign) => postCampaign(campaign),
    onSuccess: (response, campaign) => {
      queryClient.invalidateQueries(["campaign", response.data.id]);
      queryClient.invalidateQueries(["campaign_view", response.data.id]);
      queryClient.invalidateQueries(["all_campaigns"]);
      queryClient.invalidateQueries(["search"]);
      invalidateJointQueries(queryClient);
      if (onSuccess) onSuccess(response.data);
    },
    onError: errorToast,
  });
}

export function usePostMap(onSuccess) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (map) => postMap(map),
    onSuccess: (response, map) => {
      queryClient.invalidateQueries(["map", response.data.id]);
      queryClient.invalidateQueries(["all_maps", response.data.campaign_id]);
      queryClient.invalidateQueries(["campaign", response.data.campaign_id]);
      queryClient.invalidateQueries(["campaign_view", response.data.campaign_id]);
      queryClient.invalidateQueries(["submission_queue"]);
      queryClient.invalidateQueries(["manage_challenges"]);
      invalidateJointQueries(queryClient);
      if (onSuccess) onSuccess(response.data);
    },
    onError: errorToast,
  });
}

export function usePostChallenge(onSuccess) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (challenge) => postChallenge(challenge),
    onSuccess: (response, challenge) => {
      const responseChallenge = response.data;
      queryClient.invalidateQueries(["challenge", responseChallenge.id]);
      if (responseChallenge.map_id !== null) {
        queryClient.invalidateQueries(["all_challenges", responseChallenge.map_id]);
      } else {
        queryClient.invalidateQueries(["all_challenges_campaign", responseChallenge.campaign_id]);
        queryClient.invalidateQueries(["all_maps", responseChallenge.campaign_id]);
      }
      queryClient.invalidateQueries(["submission_queue"]);
      queryClient.invalidateQueries(["manage_challenges"]);
      queryClient.invalidateQueries(["top_golden_list"]);
      invalidateJointQueries(queryClient);
      if (onSuccess) onSuccess(response.data);
    },
    onError: errorToast,
  });
}

export function usePostSubmission(onSuccess) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (submission) => postSubmission(submission),
    onSuccess: (response, submission) => {
      queryClient.invalidateQueries(["recent_submissions"]);
      queryClient.invalidateQueries(["campaign_view_player"]);
      // queryClient.invalidateQueries(["campaign_view"]);
      queryClient.invalidateQueries(["submission", response.data.id]);
      if (response.data.challenge_id !== null) {
        queryClient.invalidateQueries(["challenge", response.data.challenge_id]);
        if (response.data.challenge.map_id !== null) {
          queryClient.invalidateQueries(["map", response.data.challenge.map_id]);
        } else {
          queryClient.invalidateQueries(["campaign", response.data.challenge.campaign_id]);
        }
        if (submission.tag_value_ids?.length > 0) {
          invalidateTagAssignmentQueries(queryClient);
        }
      }
      invalidateJointQueries(queryClient);
      if (onSuccess) onSuccess(response.data);
    },
    onError: errorToast,
  });
}
export function useMassVerifySubmissions(onSuccess) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data) => massVerifySubmissions(data),
    onSuccess: (response, params) => {
      queryClient.invalidateQueries(["recent_submissions"]);
      for (let i = 0; i < response.data.length; i++) {
        const submission = response.data[i];
        queryClient.invalidateQueries(["submission", submission.id]);
        if (submission.challenge_id !== null) {
          queryClient.invalidateQueries(["challenge", submission.challenge_id]);
          if (submission.challenge.map_id !== null) {
            queryClient.invalidateQueries(["map", submission.challenge.map_id]);
          } else {
            queryClient.invalidateQueries(["campaign", submission.challenge.campaign_id]);
          }
        }
      }
      invalidateJointQueries(queryClient);
      if (onSuccess) onSuccess(response.data);
    },
    onError: errorToast,
  });
}

export function usePostAccount(onSuccess, self = false) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (account) => postAccount(self, account),
    onSuccess: (response, account) => {
      queryClient.invalidateQueries(["player", response.data.player_id]);
      queryClient.invalidateQueries(["account", response.data.id]);
      queryClient.invalidateQueries(["all_accounts"]);
      queryClient.invalidateQueries(["accounts_player_claims"]);
      queryClient.invalidateQueries(["overall_stats", "verifier"]);
      if (onSuccess) onSuccess(response.data);
    },
    onError: errorToast,
  });
}

export function useClaimPlayer(onSuccess) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (player) => claimPlayer(player),
    onSuccess: (response, player) => {
      queryClient.invalidateQueries(["accounts_player_claims"]);
      queryClient.invalidateQueries(["overall_stats", "verifier"]);
      if (onSuccess) onSuccess(response.data);
    },
    onError: errorToast,
  });
}

export function usePostPlayer(onSuccess) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (player) => postPlayer(player),
    onSuccess: (response, player) => {
      queryClient.invalidateQueries(["all_players"]);
      if (onSuccess) onSuccess(response.data);
    },
    onError: errorToast,
  });
}

export function usePostPlayerSelf(onSuccess) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (player) => postPlayer(player, true),
    onSuccess: (response, player) => {
      queryClient.invalidateQueries(["all_players"]);
      if (onSuccess) onSuccess(response.data);
    },
    onError: errorToast,
  });
}

export function useRegister(onSuccess) {
  return useMutation({
    mutationFn: (data) => registerEmail(data),
    onSuccess: (response, data) => {
      if (onSuccess) onSuccess(response.data);
    },
    onError: errorToast,
  });
}
export function useVerifyEmail(onSuccess) {
  return useMutation({
    mutationFn: (token) => verifyEmail(token),
    onSuccess: (response, token) => {
      if (onSuccess) onSuccess(response.data);
    },
    onError: errorToast,
  });
}

export function useForgotPasswordRequest(onSuccess) {
  return useMutation({
    mutationFn: (data) => forgotPasswordRequest(data),
    onSuccess: (response, data) => {
      if (onSuccess) onSuccess(response.data);
    },
    onError: errorToast,
  });
}

export function useForgotPasswordVerify(onSuccess) {
  return useMutation({
    mutationFn: (data) => forgotPasswordVerify(data),
    onSuccess: (response, data) => {
      if (onSuccess) onSuccess(response.data);
    },
    onError: errorToast,
  });
}

export function usePostSuggestion(onSuccess) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data) => postSuggestion(data),
    onSuccess: (response, data) => {
      queryClient.invalidateQueries(["suggestions"]);
      queryClient.invalidateQueries(["overall_stats"]);
      if (onSuccess) onSuccess(response.data);
    },
    onError: errorToast,
  });
}
export function usePostSuggestionVote(onSuccess) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data) => postSuggestionVote(data),
    onSuccess: async (response, data) => {
      await Promise.all([
        queryClient.invalidateQueries(["suggestion"]),
        queryClient.invalidateQueries(["suggestions"]),
      ]);
      if (onSuccess) onSuccess(response.data);
    },
    onError: errorToast,
  });
}

export function usePostShowcase(onSuccess) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (submissions) => postShowcase(submissions),
    onSuccess: (response, submissions) => {
      queryClient.invalidateQueries(["showcase_submissions"]);
      if (onSuccess) onSuccess(response.data);
    },
    onError: errorToast,
  });
}

export function useSplitChallenge(onSuccess) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (challenge) => postChallengeSplit(challenge),
    onSuccess: (response, challenge) => {
      queryClient.invalidateQueries(["all_challenges"]);
      queryClient.invalidateQueries(["manage_challenges"]);
      if (onSuccess) onSuccess(response.data);
    },
    onError: errorToast,
  });
}
export function useMergeChallenges(onSuccess) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data) => postChallengeMerge(data),
    onSuccess: (response, data) => {
      queryClient.invalidateQueries(["all_challenges"]);
      queryClient.invalidateQueries(["manage_challenges"]);
      if (onSuccess) onSuccess(response.data);
    },
    onError: errorToast,
  });
}
export function useChallengeMarkPersonal(onSuccess) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data) => postChallengeMarkPersonal(data),
    onSuccess: (response, data) => {
      queryClient.invalidateQueries(["all_challenges"]);
      queryClient.invalidateQueries(["manage_challenges"]);
      if (onSuccess) onSuccess(response.data);
    },
    onError: errorToast,
  });
}

export function usePostChallengesMassEdit(onSuccess) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data) => postChallengesMassEdit(data),
    onSuccess: (response, data) => {
      queryClient.invalidateQueries(["challenge"]);
      queryClient.invalidateQueries(["all_challenges"]);
      queryClient.invalidateQueries(["all_challenges_campaign"]);
      queryClient.invalidateQueries(["map"]);
      queryClient.invalidateQueries(["campaign"]);
      queryClient.invalidateQueries(["campaign_view"]);
      queryClient.invalidateQueries(["top_golden_list"]);
      invalidateJointQueries(queryClient);
      if (onSuccess) onSuccess(response.data);
    },
    onError: errorToast,
  });
}

export function usePostVerificationNotice(onSuccess) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data) => postVerificationNotice(data),
    onSuccess: (response, data) => {
      queryClient.invalidateQueries(["submission_queue"]);
      if (onSuccess) onSuccess(response.data);
    },
    onError: errorToast,
  });
}

export function usePostServerSettings(onSuccess) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data) => postServerSettings(data),
    onSuccess: (response, data) => {
      queryClient.invalidateQueries(["server_settings"]);
      if (onSuccess) onSuccess(response.data);
    },
    onError: errorToast,
  });
}

export function usePostBadge(onSuccess) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data) => postBadge(data),
    onSuccess: (response, data) => {
      queryClient.invalidateQueries(["all_badges"]);
      queryClient.invalidateQueries(["player"]);
      if (onSuccess) onSuccess(response.data);
    },
    onError: errorToast,
  });
}
export function usePostBadgePlayer(onSuccess) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data) => postBadgePlayer(data),
    onSuccess: (response, data) => {
      queryClient.invalidateQueries(["badge_players", data.badge_id]);
      queryClient.invalidateQueries(["player"]);
      if (onSuccess) onSuccess(response.data);
    },
    onError: errorToast,
  });
}

export function usePostReport(onSuccess) {
  return useMutation({
    mutationFn: (data) => postReport(data),
    onSuccess: (response, data) => {
      if (onSuccess) onSuccess(response.data);
    },
    onError: errorToast,
  });
}

export function usePostCampaignData(onSuccess) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }) => postCampaignData(id, data),
    onSuccess: (response, { id }) => {
      queryClient.invalidateQueries(["campaign_data", id]);
      if (onSuccess) onSuccess(response.data);
    },
    onError: errorToast,
  });
}
export function usePostMapData(onSuccess) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }) => postMapData(id, data),
    onSuccess: (response, { id }) => {
      queryClient.invalidateQueries(["map_data", id]);
      queryClient.invalidateQueries(["map_data_exists", id]);
      if (onSuccess) onSuccess(response.data);
    },
    onError: errorToast,
  });
}
export function usePostMapDataBin(onSuccess) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ data, binPath, campaignId, isBinary }) =>
      postMapDataBin(data, { binPath, campaignId, isBinary }),
    onSuccess: (response, { campaignId }) => {
      queryClient.invalidateQueries(["campaign_data", campaignId]);
      queryClient.invalidateQueries(["map_data"]);
      queryClient.invalidateQueries(["map_data_exists"]);
      if (onSuccess) onSuccess(response.data);
    },
    onError: errorToast,
  });
}

export function usePostStampSubmission(onSuccess) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data) => postStampSubmission(data),
    onSuccess: (response, data) => {
      queryClient.invalidateQueries(["stamp_submission"]);
      queryClient.invalidateQueries(["stamp_submissions_for_player"]);
      if (onSuccess) onSuccess(response.data);
    },
    onError: errorToast,
  });
}
//#endregion

//#region == DELETE ==
export function useDeleteCampaignData(onSuccess) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id) => deleteCampaignData(id),
    onSuccess: (response, id) => {
      queryClient.invalidateQueries(["campaign_data", id]);
      if (onSuccess) onSuccess(response, id);
    },
    onError: errorToast,
  });
}
export function useDeleteMapData(onSuccess) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, campaignId, binPath }) => deleteMapData(id, { campaignId, binPath }),
    onSuccess: (response, { campaignId }) => {
      queryClient.invalidateQueries(["campaign_data", campaignId]);
      queryClient.invalidateQueries(["map_data"]);
      queryClient.invalidateQueries(["map_data_exists"]);
      if (onSuccess) onSuccess(response);
    },
    onError: errorToast,
  });
}
export function useDeleteCampaign(onSuccess) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id) => deleteCampaign(id),
    onSuccess: (response, id) => {
      queryClient.invalidateQueries(["campaign", id]);
      invalidateJointQueries(queryClient);
      if (onSuccess) onSuccess(response, id);
      else toast.success("Campaign deleted");
    },
    onError: errorToast,
  });
}

export function useDeleteMap(onSuccess) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id) => deleteMap(id),
    onSuccess: (response, id) => {
      queryClient.invalidateQueries(["map", id]);
      invalidateJointQueries(queryClient);
      if (onSuccess) onSuccess(response, id);
      else toast.success("Map deleted");
    },
    onError: errorToast,
  });
}

export function useDeleteChallenge(onSuccess) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id) => deleteChallenge(id),
    onSuccess: (response, id) => {
      queryClient.invalidateQueries(["challenge", id]);
      invalidateJointQueries(queryClient);
      if (onSuccess) onSuccess(response, id);
      else toast.success("Challenge deleted");
    },
    onError: errorToast,
  });
}

export function useDeleteSubmission(onSuccess) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id) => deleteSubmission(id),
    onSuccess: (response, id) => {
      queryClient.invalidateQueries(["submission", id]);
      invalidateJointQueries(queryClient);
      if (onSuccess) onSuccess(response, id);
      else toast.success("Submission deleted");
    },
    onError: errorToast,
  });
}

export function useDeletePlayer(onSuccess) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id) => deletePlayer(id),
    onSuccess: (response, id) => {
      queryClient.invalidateQueries(["player", id]);
      queryClient.invalidateQueries(["all_players"]);
      if (onSuccess) onSuccess(response, id);
      else toast.success("Player deleted");
    },
    onError: errorToast,
  });
}

export function useDeleteChangelogEntry(onSuccess) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id) => deleteChangelogEntry(id),
    onSuccess: (response, id) => {
      queryClient.invalidateQueries(["change_log"]);
      if (onSuccess) onSuccess(response, id);
      else toast.success("Changelog entry deleted");
    },
    onError: errorToast,
  });
}

export function useDeleteAccount(onSuccess) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id) => deleteAccount(id),
    onSuccess: (response, id) => {
      queryClient.invalidateQueries(["account", id]);
      queryClient.invalidateQueries(["all_accounts"]);
      queryClient.invalidateQueries(["accounts_player_claims"]);
      queryClient.invalidateQueries(["overall_stats", "verifier"]);
      if (onSuccess) onSuccess(response, id);
      else toast.success("Account deleted");
    },
    onError: errorToast,
  });
}
export function useDeleteOwnAccount(onSuccess) {
  return useMutation({
    mutationFn: () => deleteOwnAccount(),
    onSuccess: (response) => {
      if (onSuccess) onSuccess(response);
      else toast.success("Account deleted");
    },
    onError: errorToast,
  });
}

export function useDeleteLogEntry(onSuccess) {
  return useMutation({
    mutationFn: (id) => deleteLogEntry(id),
    onSuccess: (response) => {
      if (onSuccess) onSuccess(response);
      else toast.success("Log entry deleted");
    },
    onError: errorToast,
  });
}

export function useDeleteSuggestion(onSuccess) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id) => deleteSuggestion(id),
    onSuccess: (response, id) => {
      queryClient.invalidateQueries(["suggestion", id]);
      queryClient.invalidateQueries(["suggestions"]);
      if (onSuccess) onSuccess(response);
      else toast.success("Suggestion deleted");
    },
    onError: errorToast,
  });
}
export function useDeleteSuggestionVote(onSuccess) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id) => deleteSuggestionVote(id),
    onSuccess: async (response) => {
      await Promise.all([
        queryClient.invalidateQueries(["suggestion"]),
        queryClient.invalidateQueries(["suggestions"]),
      ]);
      if (onSuccess) onSuccess(response);
      else toast.success("Vote deleted");
    },
    onError: errorToast,
  });
}

export function useDeleteVerificationNotice(onSuccess) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id) => deleteVerificationNotice(id),
    onSuccess: (response) => {
      queryClient.invalidateQueries(["submission_queue"]);
      if (onSuccess) onSuccess(response);
      else toast.success("Notice removed");
    },
    onError: errorToast,
  });
}

export function useDeleteBadge(onSuccess) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id) => deleteBadge(id),
    onSuccess: (response, id) => {
      queryClient.invalidateQueries(["all_badges"]);
      queryClient.invalidateQueries(["badge_players", id]);
      queryClient.invalidateQueries(["player"]);
      if (onSuccess) onSuccess(response);
      else toast.success("Badge deleted");
    },
    onError: errorToast,
  });
}
export function useDeleteBadgePlayer(onSuccess) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, badgeId }) => deleteBadgePlayer(id),
    onSuccess: (response, { id, badgeId }) => {
      queryClient.invalidateQueries(["badge_players", badgeId]);
      queryClient.invalidateQueries(["player"]);
      if (onSuccess) onSuccess(response);
      else toast.success("Badge unassigned");
    },
    onError: errorToast,
  });
}

export function useDeleteStampSubmission(onSuccess) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id) => deleteStampSubmission(id),
    onSuccess: (response, id) => {
      queryClient.invalidateQueries(["stamp_submission", id]);
      queryClient.invalidateQueries(["stamp_submissions_for_player"]);
      if (onSuccess) onSuccess(response);
      else toast.success("Stamp submission deleted");
    },
    onError: errorToast,
  });
}
//#endregion

//#region TRAFFIC STATS
export function useGetTrafficStatsGlobal(startDate, endDate, interval = "all") {
  return useQuery({
    queryKey: ["traffic_global", startDate, endDate, interval],
    queryFn: () => fetchTrafficStatsGlobal(startDate, endDate, interval),
    onError: errorToast,
  });
}

export function useGetTrafficStatsGlobalRequests(startDate, endDate) {
  return useQuery({
    queryKey: ["traffic_global", startDate, endDate],
    queryFn: () => fetchTrafficStatsGlobalRequests(startDate, endDate),
    onError: errorToast,
  });
}
//#endregion

//#region MISC ENDPOINTS
export function usePostUploadFile(onSuccess) {
  return useMutation({
    mutationFn: ({ destination, file_name, file, map_id }) =>
      postUploadFile(destination, file_name, file, map_id),
    onSuccess: (response, parameters) => {
      if (onSuccess) onSuccess(response.data);
    },
    onError: errorToast,
  });
}
//#endregion

//#region /post
export function useGetPost(id) {
  return useQuery({
    queryKey: ["post", id],
    queryFn: () => fetchPost(id),
    onError: errorToast,
  });
}
export function useGetAdjacentPosts(id) {
  return useQuery({
    queryKey: ["adjacent_posts", id],
    queryFn: () => fetchAdjacentPosts(id),
    onError: errorToast,
  });
}
export function useGetPostPaginated(type, page, perPage, search = null, authorId = null) {
  return useQuery({
    queryKey: ["posts_paginated", type, page, perPage, search, authorId],
    queryFn: () => fetchPostPaginated(type, page, perPage, search, authorId),
  });
}
export function usePostPost(onSuccess) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (post) => postPost(post),
    onSuccess: (response, post) => {
      queryClient.invalidateQueries(["post", response.data.id + ""]);
      queryClient.invalidateQueries(["adjacent_posts"]);
      queryClient.invalidateQueries(["posts_paginated", response.data.type]);
      if (onSuccess) onSuccess(response.data);
    },
    onError: errorToast,
  });
}
export function useDeletePost(onSuccess) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id) => deletePost(id),
    onSuccess: (response, id) => {
      queryClient.invalidateQueries(["post", id]);
      queryClient.invalidateQueries(["posts_paginated"]);
      if (onSuccess) onSuccess(response, id);
      else toast.success("Post deleted");
    },
    onError: errorToast,
  });
}
//#endregion

//#region /auth/api-key
export function useGetApiKeys(accountId = null) {
  return useQuery({
    queryKey: ["api_keys", accountId],
    queryFn: () => fetchApiKeys(accountId),
    onError: errorToast,
  });
}
export function usePostApiKey(onSuccess) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data) => postApiKey(data),
    onSuccess: (response) => {
      queryClient.invalidateQueries(["api_keys"]);
      if (onSuccess) onSuccess(response.data);
    },
    onError: errorToast,
  });
}
export function useDeleteApiKey(onSuccess) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id) => deleteApiKey(id),
    onSuccess: (response) => {
      queryClient.invalidateQueries(["api_keys"]);
      if (onSuccess) onSuccess(response);
      else toast.success("API Key deleted");
    },
    onError: errorToast,
  });
}
//#endregion

//#region /challenge/like
export function useGetChallengeLikes(challengeId) {
  return useQuery({
    queryKey: ["challenge_likes", challengeId],
    queryFn: () => fetchChallengeLikes(challengeId),
    onError: errorToast,
    enabled: !!challengeId,
  });
}

export function usePostChallengeLike(onSuccess) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data) => postChallengeLike(data),
    onSuccess: (response, data) => {
      queryClient.invalidateQueries(["challenge_likes", data.challenge_id]);
      queryClient.invalidateQueries(["player_likes"]);
      queryClient.invalidateQueries(["player_stats"]);
      if (onSuccess) onSuccess(response.data);
    },
    onError: errorToast,
  });
}

export function useDeleteChallengeLike(onSuccess) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, challengeId }) => deleteChallengeLike(id),
    onSuccess: (response, { id, challengeId }) => {
      queryClient.invalidateQueries(["challenge_likes", challengeId]);
      queryClient.invalidateQueries(["player_likes"]);
      queryClient.invalidateQueries(["player_stats"]);
      if (onSuccess) onSuccess(response);
    },
    onError: errorToast,
  });
}
//#endregion

//#region /player/get-likes
export function useGetPlayerLikes(playerId, wishlistOnly = false) {
  return useQuery({
    queryKey: ["player_likes", playerId, wishlistOnly],
    queryFn: () => fetchPlayerLikes(playerId, wishlistOnly),
    onError: errorToast,
    enabled: !!playerId,
  });
}
//#endregion

//#region Admin Actions
export function useRunAdminAction(onSuccess) {
  return useMutation({
    mutationFn: ({ action, params }) => fetchAdminAction(action, params),
    onSuccess: (response, variables) => {
      if (onSuccess) onSuccess(response.data);
    },
    onError: errorToast,
  });
}
export function useProcessCampaign(onSuccess) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id) => fetchProcessCampaign(id),
    onSuccess: (response, id) => {
      queryClient.invalidateQueries(["campaign_data", id]);
      queryClient.invalidateQueries(["campaign_view", id]);
      if (onSuccess) onSuccess(response.data);
    },
    onError: errorToast,
  });
}
export function useProcessGbCampaign(onSuccess) {
  return useMutation({
    mutationFn: ({ url, regenerate }) => fetchProcessGbCampaign(url, regenerate),
    onSuccess: (response) => {
      if (onSuccess) onSuccess(response.data);
    },
    onError: errorToast,
  });
}
export function useGetTempData(url) {
  return useQuery({
    queryKey: ["temp_data", url],
    queryFn: () => fetchTempData(url),
    retry: false,
    enabled: !!url,
  });
}
export function useGetTempMapData(url, binPath) {
  return useQuery({
    queryKey: ["temp_map_data", url, binPath],
    queryFn: () => fetchTempMapData(url, binPath),
    retry: false,
    enabled: !!(url && binPath),
  });
}
//#endregion

//#region /search/abbreviations
export function useGetSearchAbbreviations() {
  return useQuery({
    queryKey: ["search_abbreviations"],
    queryFn: () => fetchSearchAbbreviations(),
    onError: errorToast,
  });
}
export function usePostSearchAbbreviations(onSuccess) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data) => postSearchAbbreviations(data),
    onSuccess: (response) => {
      queryClient.invalidateQueries(["search_abbreviations"]);
      queryClient.invalidateQueries(["search"]);
      if (onSuccess) onSuccess(response.data);
    },
    onError: errorToast,
  });
}
export function useDeleteSearchAbbreviations(onSuccess) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data) => deleteSearchAbbreviations(data),
    onSuccess: (response) => {
      queryClient.invalidateQueries(["search_abbreviations"]);
      queryClient.invalidateQueries(["search"]);
      if (onSuccess) onSuccess(response.data);
    },
    onError: errorToast,
  });
}
//#endregion

//#region /tag
export function invalidateTagDefinitionQueries(queryClient) {
  queryClient.invalidateQueries(["tag_tree"]);
  queryClient.invalidateQueries(["tag"]);
  queryClient.invalidateQueries(["tag_categories"]);
}
export function invalidateTagAssignmentQueries(queryClient) {
  queryClient.invalidateQueries(["tag_assignment"]);
  queryClient.invalidateQueries(["challenge_tags"]);
  queryClient.invalidateQueries(["challenge_tag_players"]);
  queryClient.invalidateQueries(["discovery"]);
  queryClient.invalidateQueries(["player_tag_stats"]);
}

export function useGetTagTree() {
  return useQuery({
    queryKey: ["tag_tree"],
    queryFn: () => fetchTagTree(),
    onError: errorToast,
    staleTime: 30 * 60 * 1000,
  });
}
export function useGetTag(id) {
  return useQuery({
    queryKey: ["tag", id],
    queryFn: () => fetchTag(id),
    onError: errorToast,
    enabled: !!id,
  });
}
export function usePostTag(onSuccess) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data) => postTag(data),
    onSuccess: (response) => {
      invalidateTagDefinitionQueries(queryClient);
      //Removed values also remove their assignments
      invalidateTagAssignmentQueries(queryClient);
      if (onSuccess) onSuccess(response.data);
    },
    onError: errorToast,
  });
}
export function useDeleteTag(onSuccess) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id) => deleteTag(id),
    onSuccess: (response) => {
      invalidateTagDefinitionQueries(queryClient);
      invalidateTagAssignmentQueries(queryClient);
      if (onSuccess) onSuccess(response.data);
    },
    onError: errorToast,
  });
}
export function useClearTagAssignments(onSuccess) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data) => clearTagAssignments(data),
    onSuccess: (response) => {
      invalidateTagAssignmentQueries(queryClient);
      if (onSuccess) onSuccess(response.data);
    },
    onError: errorToast,
  });
}
//#endregion

//#region /tag/category
export function useGetTagCategories() {
  return useQuery({
    queryKey: ["tag_categories"],
    queryFn: () => fetchTagCategories(),
    onError: errorToast,
  });
}
export function usePostTagCategory(onSuccess) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data) => postTagCategory(data),
    onSuccess: (response) => {
      invalidateTagDefinitionQueries(queryClient);
      if (onSuccess) onSuccess(response.data);
    },
    onError: errorToast,
  });
}
export function useDeleteTagCategory(onSuccess) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id) => deleteTagCategory(id),
    onSuccess: (response) => {
      invalidateTagDefinitionQueries(queryClient);
      if (onSuccess) onSuccess(response.data);
    },
    onError: errorToast,
  });
}
//#endregion

//#region /tag/assignment
export function useGetTagAssignment(challengeId, playerId) {
  return useQuery({
    queryKey: ["tag_assignment", challengeId, playerId],
    queryFn: () => fetchTagAssignment(challengeId, playerId),
    onError: errorToast,
    enabled: !!challengeId && !!playerId,
    staleTime: 0,
  });
}
// The player's assignments on all challenges of a map they have tagged
export function useGetMapTagAssignments(mapId, playerId) {
  return useQuery({
    queryKey: ["tag_assignment", "map", mapId, playerId],
    queryFn: () => fetchMapTagAssignments(mapId, playerId),
    onError: errorToast,
    enabled: !!mapId && !!playerId,
    staleTime: 0,
  });
}
export function usePostTagAssignment(onSuccess) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data) => postTagAssignment(data),
    onSuccess: (response) => {
      invalidateTagAssignmentQueries(queryClient);
      if (onSuccess) onSuccess(response.data);
    },
    onError: errorToast,
  });
}
export function useDeleteTagAssignment(onSuccess) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id) => deleteTagAssignment(id),
    onSuccess: (response) => {
      invalidateTagAssignmentQueries(queryClient);
      if (onSuccess) onSuccess(response.data);
    },
    onError: errorToast,
  });
}
//#endregion

//#region /tag/challenge
export function useGetChallengeTagCounts(challengeId) {
  return useQuery({
    queryKey: ["challenge_tags", "challenge", challengeId],
    queryFn: () => fetchChallengeTagCounts({ challengeIds: challengeId }),
    onError: errorToast,
    enabled: !!challengeId,
  });
}
export function useGetMapTagCounts(mapId) {
  return useQuery({
    queryKey: ["challenge_tags", "map", mapId],
    queryFn: () => fetchChallengeTagCounts({ mapId }),
    onError: errorToast,
    enabled: !!mapId,
  });
}
export function useGetChallengeTagPlayers(challengeId, tagValueId) {
  return useQuery({
    queryKey: ["challenge_tag_players", challengeId, tagValueId],
    queryFn: () => fetchChallengeTagPlayers(challengeId, tagValueId),
    onError: errorToast,
    enabled: !!challengeId && !!tagValueId,
  });
}
//#endregion

//#region /challenge/discovery
export function useGetDiscovery(filter, group = "all", page = 1, perPage = null, seed = null) {
  const { user } = useAuth();
  return useQuery({
    queryKey: [
      "discovery",
      filter,
      group,
      page,
      perPage,
      seed,
      filter?.exclude_cleared ? user?.player_id : null,
    ],
    queryFn: () => fetchDiscovery(filter, group, page, perPage, seed),
    onError: errorToast,
    keepPreviousData: !filter?.exclude_cleared,
  });
}
//#endregion

//#region Untagged challenges
export function useGetUntaggedChallengeIds(playerId, tagIds = []) {
  const { user, hasPlayerClaimed } = useAuth();
  return useQuery({
    queryKey: ["untagged_challenge_ids", playerId, user?.player_id, tagIds],
    queryFn: () => fetchUntaggedChallengeIds(playerId, tagIds),
    onError: errorToast,
    enabled: !!playerId && hasPlayerClaimed,
    // Keep list membership fixed until the page is left or the player changes.
    staleTime: Infinity,
    cacheTime: 0,
    refetchOnMount: false,
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
  });
}
export function useGetChallengesForTagging(challengeIds) {
  return useQuery({
    queryKey: ["tagging_challenges", challengeIds],
    queryFn: () => fetchChallenge(challengeIds, false),
    onError: errorToast,
    enabled: challengeIds.length > 0,
  });
}
//#endregion

export const ONLINE_PLAYERS_REFRESH_SECONDS = 10;
export function useGetOnlinePlayers(recency = null, count = null, recentWins = null) {
  return useQuery({
    queryKey: ["online_players", recency, count, recentWins],
    queryFn: () => fetchOnlinePlayers(recency, count, null, recentWins),
    onError: errorToast,
    refetchInterval: ONLINE_PLAYERS_REFRESH_SECONDS * 1000,
  });
}
// Errors are not toasted, since the online status of a single player is only shown if available
export function useGetOnlinePlayer(playerId, count = null) {
  return useQuery({
    queryKey: ["online_players", null, count, playerId],
    queryFn: () => fetchOnlinePlayers(null, count, playerId),
    refetchInterval: ONLINE_PLAYERS_REFRESH_SECONDS * 1000,
  });
}
export const TWITCH_LIVE_STATUS_REFRESH_SECONDS = 60;
// Errors are not toasted, since the live status is optional. A failed request just shows the status as unknown
export function useGetTwitchLiveStatus(logins) {
  return useQuery({
    queryKey: ["twitch_live_status", logins],
    queryFn: () => fetchTwitchLiveStatus(logins),
    enabled: logins.length > 0,
    keepPreviousData: true,
    retry: false,
    refetchInterval: TWITCH_LIVE_STATUS_REFRESH_SECONDS * 1000,
  });
}
