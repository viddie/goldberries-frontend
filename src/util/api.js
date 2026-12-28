import axios from "axios";

import { DIFF_CONSTS, difficultyIdToSort } from "./constants";

const TWITCH_GQL_URL = "https://gql.twitch.tv/gql";
// Public client ID of the twitch.tv website. The GQL API is unofficial, but it's the only way to get the live status
// of a channel from the client, since the official Helix API requires an app access token
const TWITCH_PUBLIC_CLIENT_ID = "kimne78kx3ncx6brgo4mv6wki5h1ko";

//#region == GET ==

//type: "hard", "standard", "campaign", "map", "challenge", "player"
export function fetchGoldenList(
  type,
  id = null,
  options = { include_archived: false, include_arbitrary: false },
) {
  const data = {};

  if (type === "hard") {
    data.hard = true;
  } else if (type === "standard") {
    data.standard = true;
  } else if (type === "campaign") {
    data.campaign = id;
  } else if (type === "map") {
    data.map = id;
  } else if (type === "challenge") {
    data.challenge = id;
  } else if (type === "player") {
    data.player = id;
  }

  if (options.include_archived) data.archived = true;
  if (options.include_arbitrary) data.arbitrary = true;

  return axios.get("/lists/golden-list", { params: data });
}

export function fetchTopGoldenList(type, id = null, filter, highlightPlayerId = null) {
  const data = {
    archived: filter.archived,
    undetermined: filter.undetermined,
    min_diff_sort: difficultyIdToSort(filter.min_diff_id),
    max_diff_sort: difficultyIdToSort(filter.max_diff_id ?? DIFF_CONSTS.HIGHEST_TIER_ID),
    hide_objectives: filter.hide_objectives,
    sub_count_is_min: filter.sub_count_is_min ?? false,
    clear_state: filter.clear_state ?? 0,

    highlight_player_id: highlightPlayerId || null,
  };

  if (filter.sub_count !== null && filter.sub_count !== "") data.sub_count = filter.sub_count;
  if (filter.start_date !== null && filter.start_date !== "") data.start_date = filter.start_date;
  if (filter.end_date !== null && filter.end_date !== "") data.end_date = filter.end_date;
  if (type !== "player") {
    if (filter.country !== null && filter.country !== "") data.country = filter.country;
    if (filter.input_method !== null && filter.input_method !== "") data.input_method = filter.input_method;
  }

  let endpoint = "/lists/top-golden-list";
  if (type === "all") {
  } else if (type === "hitlist") {
    endpoint = "/top-golden-hitlist.php";
  } else if (type === "campaign") {
    data.campaign = id;
  } else if (type === "map") {
    data.map = id;
  } else if (type === "player") {
    data.player = id;
  }

  return axios.get(endpoint, {
    params: data,
  });
}

export function fetchAllChallenges(isFullGame = false) {
  return axios.get("/challenge", {
    params: {
      id: "all",
      is_full_game: isFullGame,
    },
  });
}

export function fetchAllCampaigns(empty, rejected) {
  const params = {
    id: "all",
    maps: true,
    challenges: true,
    empty: empty,
    rejected: rejected,
  };
  return axios.get("/campaign", { params: params });
}
export function fetchAllMapsInCampaign(campaignId) {
  return axios.get("/campaign", {
    params: {
      id: campaignId,
      maps: true,
      challenges: true,
    },
  });
}

export function fetchAllChallengesInMap(mapId) {
  return axios.get("/map", {
    params: {
      id: mapId,
      challenges: true,
    },
  });
}
export function fetchAllChallengesInCampaign(campaignId) {
  return axios.get("/campaign", {
    params: {
      id: campaignId,
      challenges: true,
    },
  });
}

export function fetchObjectiveSubmissionCount(type = null, id = null) {
  const params = {};
  if (type !== null) {
    params.type = type;
    params.id = id;
  }
  return axios.get("/objective/submission-count", { params: params });
}
export function fetchAllObjectives() {
  return axios.get("/objective", { params: { id: "all" } });
}
export function fetchAllDifficulties() {
  return axios.get("/difficulty", { params: { id: "all" } });
}

export function fetchAllPlayerClaims() {
  return axios.get("/account/claimed-players");
}
export function fetchAllAccounts() {
  return axios.get("/account", { params: { id: "all" } });
}
export function fetchDevAccountOverride() {
  return axios.get("/auth/dev_account_override");
}
export function fetchAccount(id) {
  return axios.get("/account", { params: { id: id } });
}
export function fetchAllPlayers() {
  return axios.get("/player/all");
}
export function fetchPlayerList(group) {
  return axios.get("/player/group", { params: { group: group } });
}

export function fetchCampaign(
  id,
  maps = true,
  challenges = true,
  submission = true,
  empty = false,
  rejected = false,
) {
  const params = {
    id: id,
    maps: maps,
    challenges: challenges,
    submissions: submission,
  };
  if (empty) params.empty = true;
  if (rejected) params.rejected = true;

  return axios.get("/campaign", { params });
}

export function fetchCampaignView(id) {
  return axios.get("/campaign/view", {
    params: {
      id: id,
    },
  });
}
export function fetchCampaignViewPlayer(id, playerId) {
  return axios.get("/campaign/view-player", {
    params: {
      id: id,
      player_id: playerId,
    },
  });
}

export function fetchMap(id, challenges = true, submission = true, rejected = true, other_maps = false) {
  return axios.get("/map", {
    params: {
      id: id,
      challenges: challenges,
      submissions: submission,
      rejected: rejected,
      other_maps: other_maps,
    },
  });
}

export function fetchRejectedMapList() {
  return axios.get("/map/rejected");
}
export function fetchRejectedChallenges() {
  return axios.get("/challenge/rejected");
}

export function fetchChallenge(id, submissions = true) {
  return axios.get("/challenge", {
    params: {
      id: id,
      depth: 3,
      submissions: submissions,
    },
  });
}

export function fetchSubmission(id) {
  return axios.get("/submission", {
    params: {
      id: id,
    },
  });
}

export function fetchSubmissionQueue() {
  return axios.get("/submission/queue");
}

export function fetchSubmissionQueueInspect(id) {
  return axios.get("/submission/queue-inspect", {
    params: {
      id: id,
    },
  });
}

export function fetchPlayer(id) {
  return axios.get("/player", {
    params: {
      id: id,
      customization: true,
    },
  });
}

export function fetchPlayerSubmissions(id, archived, arbitrary) {
  return axios.get("/player/submissions", {
    params: {
      player_id: id,
      archived: archived,
      arbitrary: arbitrary,
    },
  });
}

export function fetchChangelog(type, id) {
  return axios.get("/change", {
    params: {
      type: type,
      id: id,
    },
  });
}

export function fetchRecentSubmissions(
  verified,
  page,
  perPage,
  search = null,
  playerId = null,
  challengeId = null,
) {
  const data = {
    page: page,
    per_page: perPage,
  };

  if (verified !== null) data.verified = verified;
  if (search) data.search = search;
  if (playerId) data.player = playerId;
  if (challengeId) data.challenge_id = challengeId;

  return axios.get("/submission/recent", {
    params: data,
  });
}

export function fetchShowcaseSubmissions(playerId) {
  return axios.get("/showcase", {
    params: {
      player_id: playerId,
    },
  });
}

export function fetchCampaignsPaginated(page, perPage, search) {
  return axios.get("/campaign/paginated", {
    params: {
      page: page,
      per_page: perPage,
      search: search,
    },
  });
}

export function fetchStatsVerifierTools() {
  return axios.get("/stats/verifier-tools");
}
export function fetchVerifierStats() {
  return axios.get("/stats/verifier-stats");
}

export function fetchPlayerStats(id) {
  return axios.get("/player/stats", {
    params: {
      id: id,
    },
  });
}

export function fetchPlayerTagStats(id) {
  return axios.get("/player/tag-stats", {
    params: {
      id: id,
    },
  });
}

export function fetchPlayerYearlyRecap(id, year = null) {
  const params = { id: id };
  if (year) params.year = year;
  return axios.get("/player/yearly-recap", {
    params: params,
  });
}

export function fetchPlayerYearlyRecapFirstClears(id, year) {
  return axios.get("/player/yearly-recap", {
    params: { id: id, year: year, first_clears: true },
  });
}

export function fetchSearch(search, searchIn) {
  return axios.get("/search", {
    params: {
      q: search,
      in: searchIn,
    },
  });
}

//#region /search/abbreviations
export function fetchSearchAbbreviations() {
  return axios.get("/search/abbreviations");
}
export function postSearchAbbreviations(data) {
  return axios.post("/search/abbreviations", data);
}
export function deleteSearchAbbreviations({ type, id }) {
  return axios.delete("/search/abbreviations", { params: { type, id } });
}
//#endregion

export function fetchLogs(page, perPage, level, topic, search, start_date, end_date) {
  return axios.get("/logging", {
    params: {
      page: page,
      per_page: perPage,
      level: level,
      topic: topic,
      search: search,
      start_date: start_date,
      end_date: end_date,
    },
  });
}

export function fetchSuggestions(
  page,
  perPage,
  expired = null,
  challengeId = null,
  type = "all",
  search = null,
) {
  const params = {
    page: page,
    per_page: perPage,
    type: type,
  };
  if (expired !== null) params.expired = expired;
  if (challengeId !== null) params.challenge = challengeId;
  if (search !== null && search !== "") params.search = search;
  return axios.get("/suggestion/paginated", {
    params: params,
  });
}
export function fetchSuggestion(id) {
  return axios.get("/suggestion", {
    params: {
      id: id,
    },
  });
}
export function fetchLastPlacementSuggestion(challengeId) {
  return axios
    .get("/suggestion/last-placement-suggestion.php", {
      params: {
        challenge: challengeId,
      },
    })
    .catch((error) => {
      if (error.response?.status === 404) return null;
      throw error;
    });
}

export function fetchStatsGlobal(month = null) {
  const params = {};
  if (month) params.month = month;
  return axios.get("/stats/global", {
    params: params,
  });
}
export function fetchStatsMonthlyRecap(month, allClearsTierSort = null, firstClearsTierSort = null) {
  const params = { month: month };
  if (allClearsTierSort) params.all_clears_tier_sort = allClearsTierSort;
  if (firstClearsTierSort) params.first_clears_tier_sort = firstClearsTierSort;
  return axios.get("/stats/monthly-recap", {
    params: params,
  });
}
export function fetchStatsMonthlyTierClears() {
  return axios.get("/stats/monthly-tier-clears");
}
export function fetchStatsPlayerTierClearCounts(groupBy = null) {
  const params = {};
  if (groupBy) params.group_by = groupBy;
  return axios.get("/stats/player-tier-clear-counts", { params });
}
export function fetchStatsMostGoldened(date) {
  const data = {};
  if (date) data.date = date;
  return axios.get("/stats/most-goldened", { params: data });
}
export function fetchStatsMisc() {
  return axios.get("/stats/misc");
}
export function fetchStatsCollectibleCounts() {
  return axios.get("/stats/collectible-counts");
}

export function fetchModInfo(url) {
  const params = { url };
  return axios.get("/util/get-mod-info", {
    params: params,
  });
}

export function fetchModDirectDownloadLink(url) {
  const params = { url };
  return axios.get("/util/get-everest-dl-link", {
    params: params,
  });
}

export function fetchServerSettings() {
  return axios.get("/server-settings");
}

export function fetchAdminAction(action, params = {}) {
  return axios.get("/admin/actions.php", {
    params: { action, ...params },
  });
}

export function fetchBadges() {
  return axios.get("/badge", {
    params: {
      id: "all",
    },
  });
}
export function fetchBadge(badgeId) {
  return axios.get("/badge", {
    params: {
      id: badgeId,
    },
  });
}
export function fetchBadgePlayers(badgeId) {
  return axios.get("/badge/get-players", {
    params: {
      id: badgeId,
    },
  });
}

export function fetchCampaignByGbUrl(gamebananaUrl) {
  return axios.get("/campaign/find-by-gb-url", { params: { gamebanana_url: gamebananaUrl } });
}
export function fetchCampaignData(id) {
  return axios.get("/campaign/data", { params: { id } });
}
export function fetchProcessCampaign(id) {
  return axios.get("/admin/process-campaign", { params: { id } });
}
export function fetchProcessGbCampaign(url, regenerate = false) {
  const params = { gamebanana_url: url };
  if (regenerate) params.regenerate = "true";
  return axios.get("/admin/process-gb-campaign", { params });
}
export function fetchTempData(url) {
  return axios.get("/admin/temp-campaign-data", { params: { gamebanana_url: url } });
}
export function fetchTempMapData(url, binPath, checkExists = false) {
  const params = { gamebanana_url: url, bin_path: binPath };
  if (checkExists) params.check_exists = "true";
  return axios.get("/admin/temp-map-data", { params });
}
export function fetchMapData(id, { campaignId, binPath, checkExists, roomsOnly } = {}) {
  const params = {};
  if (id) params.id = id;
  if (binPath) params.bin_path = binPath;
  if (campaignId) params.campaign_id = campaignId;
  if (checkExists) params.check_exists = true;
  if (roomsOnly) params.rooms_only = true;
  return axios.get("/map/data", { params });
}

export function fetchStampSubmission(id) {
  return axios.get("/stamp/stamp", { params: { id } });
}
export function fetchStampSubmissionsForPlayer(playerId) {
  return axios.get("/stamp/get-for-player", { params: { id: playerId } });
}
export function fetchOnlinePlayers(recency = null, count = null, playerId = null, recentWins = null) {
  const params = {};
  if (recency !== null) params.recency = recency;
  if (count !== null) params.count = count;
  if (playerId !== null) params.player_id = playerId;
  if (recentWins !== null) params.recent_wins = recentWins;
  return axios.get("/ingame-status/online", { params });
}
// Returns an object mapping each (lowercased) login to whether the channel is live. Unknown logins are left out.
// Uses fetch instead of axios, since the global axios config sends credentials, which the GQL API doesn't allow
export async function fetchTwitchLiveStatus(logins) {
  const response = await fetch(TWITCH_GQL_URL, {
    method: "POST",
    headers: { "Client-Id": TWITCH_PUBLIC_CLIENT_ID, "Content-Type": "application/json" },
    body: JSON.stringify({
      query: "query($logins: [String!]) { users(logins: $logins) { login stream { id } } }",
      variables: { logins },
    }),
  });
  if (!response.ok) throw new Error("Twitch GQL request failed with status " + response.status);
  const json = await response.json();
  const users = json.data?.users;
  if (!Array.isArray(users)) throw new Error("Invalid Twitch GQL response");
  const result = {};
  for (const user of users) {
    if (user) result[user.login.toLowerCase()] = user.stream !== null;
  }
  return result;
}
//#endregion

//#region == POST ==
export function postCampaign(data) {
  return axios.post("/campaign", formatDataForApi(data));
}

export function postMap(data) {
  return axios.post("/map", formatDataForApi(data));
}

export function postChallenge(data) {
  return axios.post("/challenge", formatDataForApi(data));
}
export function postChallengeSplit(data) {
  data.split = true;
  return axios.post("/challenge", formatDataForApi(data));
}
export function postChallengeMerge(data) {
  data.merge = true;
  return axios.post("/challenge", formatDataForApi(data));
}
export function postChallengeMarkPersonal(data) {
  data.mark_personal = true;
  return axios.post("/challenge", formatDataForApi(data));
}
export function postChallengesMassEdit(data) {
  return axios.post("/challenge", formatDataForApi(data));
}
export function postVerificationNotice(data) {
  return axios.post("/verification-notice", formatDataForApi(data));
}

export function postSubmission(data) {
  return axios.post("/submission", formatDataForApi(data));
}
export function massVerifySubmissions(data) {
  return axios.post("/submission/mass-verify", formatDataForApi(data));
}

export function claimPlayer(player) {
  return axios.post(
    "/account",
    formatDataForApi({
      self: true,
      claimed_player_id: player.id,
    }),
  );
}

export function postPlayer(data, self = false) {
  if (self) {
    data.self = true;
  }
  return axios.post("/player", formatDataForApi(data));
}

export function postAccount(self, data) {
  return axios.post(
    "/account",
    formatDataForApi({
      ...data,
      self: self,
    }),
  );
}

export function registerEmail(data) {
  return axios.get("/auth/register", {
    params: {
      email: data.email,
      password: data.password,
    },
  });
}
export function verifyEmail(token) {
  return axios.get("/auth/register", {
    params: {
      verify: token,
    },
  });
}
export function forgotPasswordRequest(email) {
  return axios.get("/auth/forgot_password", {
    params: {
      email: email,
    },
  });
}
export function forgotPasswordVerify(data) {
  return axios.get("/auth/forgot_password", {
    params: {
      token: data.token,
      password: data.password,
    },
  });
}

export function postSuggestion(data) {
  return axios.post("/suggestion", formatDataForApi(data));
}
export function postSuggestionVote(data) {
  return axios.post("/suggestion/vote", formatDataForApi(data));
}

export function postShowcase(submissions) {
  return axios.post("/showcase", formatDataForApi(submissions));
}

export function postServerSettings(settings) {
  return axios.post("/server-settings", formatDataForApi(settings));
}

export function postBadge(data) {
  return axios.post("/badge", formatDataForApi(data));
}
export function postBadgePlayer(data) {
  return axios.post("/badge/player", formatDataForApi(data));
}

export function postReport(data) {
  return axios.post("/util/post-report", formatDataForApi(data));
}

export function postCampaignData(id, data) {
  return axios.post("/campaign/data", data, { params: { id } });
}
export function postMapData(id, data) {
  return axios.post("/map/data", data, { params: { id } });
}
export function postMapDataBin(data, { binPath, campaignId, isBinary = false }) {
  const config = { params: { bin_path: binPath, campaign_id: campaignId } };
  if (isBinary) {
    config.headers = { "Content-Type": "application/octet-stream" };
  }
  return axios.post("/map/data", data, config);
}

export function postStampSubmission(data) {
  return axios.post("/stamp/stamp", formatDataForApi(data));
}
//#endregion

//#region == DELETE ==
export function deleteCampaignData(id) {
  return axios.delete("/campaign/data", {
    params: { id },
  });
}
export function deleteMapData(id, { campaignId, binPath } = {}) {
  const params = {};
  if (id) params.id = id;
  if (campaignId) params.campaign_id = campaignId;
  if (binPath) params.bin_path = binPath;
  return axios.delete("/map/data", { params });
}
export function deleteCampaign(id) {
  return axios.delete("/campaign", {
    params: {
      id: id,
    },
  });
}

export function deleteMap(id) {
  return axios.delete("/map", {
    params: {
      id: id,
    },
  });
}

export function deleteChallenge(id) {
  return axios.delete("/challenge", {
    params: {
      id: id,
    },
  });
}

export function deleteSubmission(id) {
  return axios.delete("/submission", {
    params: {
      id: id,
    },
  });
}

export function deletePlayer(id) {
  return axios.delete("/player", {
    params: {
      id: id,
    },
  });
}

export function deleteChangelogEntry(id) {
  return axios.delete("/change", {
    params: {
      id: id,
    },
  });
}

export function deleteOwnAccount() {
  return axios.delete("/account", {
    params: {
      self: true,
    },
  });
}
export function deleteAccount(id) {
  return axios.delete("/account", {
    params: {
      id: id,
    },
  });
}

export function deleteLogEntry(id) {
  return axios.delete("/logging", {
    params: {
      id: id,
    },
  });
}

export function deleteSuggestion(id) {
  return axios.delete("/suggestion", {
    params: {
      id: id,
    },
  });
}
export function deleteSuggestionVote(id) {
  return axios.delete("/suggestion/vote", {
    params: {
      id: id,
    },
  });
}

export function deleteVerificationNotice(id) {
  return axios.delete("/verification-notice", {
    params: {
      id: id,
    },
  });
}

export function deleteBadge(id) {
  return axios.delete("/badge", {
    params: {
      id: id,
    },
  });
}
export function deleteBadgePlayer(id) {
  return axios.delete("/badge/player", {
    params: {
      id: id,
    },
  });
}

export function deleteStampSubmission(id) {
  return axios.delete("/stamp/stamp", { params: { id } });
}
//#endregion

//#region == Utility ==
export function formatDataForApi(data) {
  //Loop through all props in data
  //If prop is a string, trim it. if its empty, set it to null

  for (const prop in data) {
    if (typeof data[prop] === "string") {
      data[prop] = data[prop].trim();
      if (data[prop] === "") data[prop] = null;
    } else if (typeof data[prop] === "object") {
      data[prop] = formatDataForApi(data[prop]);
    }
  }
  return data;
}
//#endregion

//#region TRAFFIC STATS
export function fetchTrafficStatsGlobal(startDate, endDate, interval = "all") {
  const params = {};
  if (startDate) params.start_date = startDate;
  if (endDate) params.end_date = endDate;
  if (interval && interval !== "all") params.interval = interval;
  return axios.get("/traffic/global", {
    params: params,
  });
}

export function fetchTrafficStatsGlobalRequests(startDate, endDate) {
  const params = {};
  if (startDate) params.start_date = startDate;
  if (endDate) params.end_date = endDate;
  return axios.get("/traffic/list-requests", {
    params: params,
  });
}
//#endregion

//#region MISC ENDPOINTS
export function postUploadFile(destination, file_name, file, map_id = null) {
  const data = new FormData();
  data.append("file", file);
  data.append("destination", destination);
  data.append("file_name", file_name);
  if (map_id) data.append("map_id", map_id);
  return axios.post("/admin/upload-file", data, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });
}
//#endregion

//#region /post
export function fetchPost(id) {
  return axios.get("/post", { params: { id: id } });
}
export function fetchAdjacentPosts(id) {
  return axios.get("/post/adjacent", { params: { id: id } });
}
export function fetchPostPaginated(type, page, perPage, search = null, authorId = null) {
  const data = {
    type: type,
    page: page,
    per_page: perPage,
  };

  if (search) data.search = search;
  if (authorId) data.author_id = authorId;

  return axios.get("/post/paginated", { params: data });
}
export function postPost(data) {
  return axios.post("/post", formatDataForApi(data));
}
export function deletePost(id) {
  return axios.delete("/post", { params: { id: id } });
}
//#endregion

//#region /auth/api-key
export function fetchApiKeys(accountId = null) {
  return axios.get("/auth/api-key", { params: accountId ? { account_id: accountId } : {} });
}
export function postApiKey(data) {
  return axios.post("/auth/api-key", formatDataForApi(data));
}
export function deleteApiKey(id) {
  return axios.delete("/auth/api-key", { params: { id: id } });
}
//#endregion

//#region /challenge/like
export function fetchChallengeLikes(challengeId) {
  return axios.get("/challenge/like", {
    params: {
      challenge_id: challengeId,
    },
  });
}

export function postChallengeLike(data) {
  return axios.post("/challenge/like", formatDataForApi(data));
}

export function deleteChallengeLike(id) {
  return axios.delete("/challenge/like", {
    params: {
      id: id,
    },
  });
}
//#endregion

//#region /player/get-likes
export function fetchPlayerLikes(playerId, wishlistOnly) {
  return axios.get("/player/get-likes", {
    params: {
      player_id: playerId,
      wishlist_only: wishlistOnly,
    },
  });
}
//#endregion

//#region /player/untagged-challenges
export function fetchUntaggedChallengeIds(playerId, tagIds = []) {
  const params = { player_id: playerId };
  if (tagIds.length > 0) params.tag_ids = tagIds.join(",");
  return axios.get("/player/untagged-challenges", { params });
}
//#endregion

//#region /tag
export function fetchTagTree() {
  return axios.get("/tag");
}
export function fetchTag(id) {
  return axios.get("/tag", { params: { id: id } });
}
export function postTag(data) {
  //description is required by the API, so it can't go through formatDataForApi (which turns "" into null)
  const description = (data.description ?? "").trim();
  return axios.post("/tag", { ...formatDataForApi({ ...data }), description });
}
export function deleteTag(id) {
  return axios.delete("/tag", { params: { id: id } });
}
export function clearTagAssignments(data) {
  return axios.post("/tag/clear-assignments", data);
}
//#endregion

//#region /tag/category
export function fetchTagCategories() {
  return axios.get("/tag/category");
}
export function fetchTagCategory(id) {
  return axios.get("/tag/category", { params: { id: id } });
}
export function postTagCategory(data) {
  return axios.post("/tag/category", formatDataForApi(data));
}
export function deleteTagCategory(id) {
  return axios.delete("/tag/category", { params: { id: id } });
}
//#endregion

//#region /tag/assignment
export function fetchTagAssignment(challengeId, playerId) {
  return axios.get("/tag/assignment", { params: { challenge_id: challengeId, player_id: playerId } });
}
export function fetchMapTagAssignments(mapId, playerId) {
  return axios.get("/tag/assignment", { params: { map_id: mapId, player_id: playerId } });
}
export function postTagAssignment(data) {
  return axios.post("/tag/assignment", data);
}
export function deleteTagAssignment(id) {
  return axios.delete("/tag/assignment", { params: { id: id } });
}
//#endregion

//#region /tag/challenge
//Either pass challengeIds (number or array of numbers) or mapId
export function fetchChallengeTagCounts({ challengeIds = null, mapId = null }) {
  const params = {};
  if (mapId !== null) params.map_id = mapId;
  else params.challenge_id = challengeIds;
  return axios.get("/tag/challenge", { params });
}
export function fetchChallengeTagPlayers(challengeId, tagValueId) {
  return axios.get("/tag/challenge", { params: { challenge_id: challengeId, tag_value_id: tagValueId } });
}
//#endregion

//#region /challenge/discovery
// seed: only allowed for group "all" or "random", makes the random order reproducible
export function fetchDiscovery(filter, group = "all", page = 1, perPage = null, seed = null) {
  const params = { filter: JSON.stringify(filter ?? {}), group, page };
  if (perPage !== null) params.per_page = perPage;
  if (seed !== null) params.seed = seed;
  return axios.get("/challenge/discovery", { params });
}
//#endregion
