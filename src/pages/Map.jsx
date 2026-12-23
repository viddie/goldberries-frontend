import {
  Box,
  Button,
  Chip,
  CircularProgress,
  Divider,
  MenuItem,
  Select,
  Stack,
  Tooltip,
  Typography,
  useMediaQuery,
} from "@mui/material";
import { useNavigate, useParams } from "react-router-dom";
import {
  faArrowRightToBracket,
  faBasketShopping,
  faDatabase,
  faEdit,
  faExclamationTriangle,
  faHeart,
  faInfoCircle,
  faPlus,
  faTags,
} from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { useTranslation } from "react-i18next";
import { useCallback, useEffect, useRef, useState } from "react";
import { useTheme } from "@emotion/react";

import { getCampaignName, getChallengeNameShort, getMapLobbyInfo, getMapName } from "../util/data_util";
import {
  BasicContainerBox,
  ErrorDisplay,
  HeadTitle,
  LoadingSpinner,
  StyledLink,
  TooltipLineBreaks,
  ObjectName,
} from "../components/basic";
import {
  ChallengeFcIcon,
  DifficultyChip,
  ObjectiveIcon,
  OtherIcon,
  VerificationStatusChip,
} from "../components/goldberries";
import { CustomModal, ModalButtons, useModal } from "../hooks/useModal";
import {
  FormMapWrapper,
  COLLECTIBLES,
  getCollectibleIcon,
  getCollectibleName,
} from "../components/forms/Map";
import { useAuth } from "../hooks/AuthProvider";
import { getQueryData, useCheckMapDataExists, useGetMap, usePostMap } from "../hooks/useApi";
import { Changelog } from "../components/Changelog";
import { SuggestedDifficultyChart, SuggestedDifficultyTierCounts } from "../components/stats_page/Stats";
import { useAppSettings } from "../hooks/AppSettingsProvider";
import { LikeButton } from "../components/likes";
import { ChallengeTagsSection, MapTagsOverview } from "../components/tags";
import { MapDataDialog } from "../components/map_data/MapDataDialog";

import { MapNoProgressTooltip } from "./Campaign";
import {
  AuthorDetailsRow,
  MedianTimeTaken,
  CalculatedFractionalTierChip,
  CampaignDetailsRow,
  ChallengePendingSubmissions,
  ChallengeSubmissionTable,
  DetailsRow,
  FadingMapBanner,
  LobbyDetailsRow,
  MapDetailsRow,
  NoteDisclaimer,
  TwoColumnDetailsGrid,
  UrlDetailsRow,
} from "./Challenge";

export function PageMap() {
  const { id, "*": rest } = useParams();

  // Parse rest: "view/roomName", "view", or "challengeId"
  let challengeId = undefined;
  let openViewer = false;
  let initialRoom = undefined;

  if (rest?.startsWith("view")) {
    openViewer = true;
    const roomPart = rest.slice("view".length + 1); // skip "view/"
    if (roomPart) initialRoom = roomPart;
  } else if (rest) {
    challengeId = parseInt(rest);
  }

  return (
    <BasicContainerBox
      maxWidth="md"
      sx={{
        backgroundColor: "#282828",
        border: "none",
        p: 0,
        pt: 0,
        pb: 0,
        overflow: "hidden",
      }}
    >
      <MapDisplay
        id={parseInt(id)}
        challengeId={challengeId}
        openViewer={openViewer}
        initialRoom={initialRoom}
      />
    </BasicContainerBox>
  );
}

export function MapDisplay({ id, challengeId, isModal = false, openViewer = false, initialRoom }) {
  const { t } = useTranslation(undefined, { keyPrefix: "map" });
  const { t: t_c } = useTranslation(undefined, { keyPrefix: "challenge" });
  const { t: t_g } = useTranslation(undefined, { keyPrefix: "general" });
  const { settings } = useAppSettings();
  const { t: t_sts } = useTranslation(undefined, { keyPrefix: "submit.tabs.single" });
  const auth = useAuth();
  const theme = useTheme();
  const isMdScreen = useMediaQuery(theme.breakpoints.up("md"));
  const isSmScreen = useMediaQuery(theme.breakpoints.up("sm"));
  const navigate = useNavigate();
  const query = useGetMap(id);
  const mapDataExistsQuery = useCheckMapDataExists(id);
  const [selectedChallengeId, setSelectedChallengeId] = useState(challengeId ?? null);
  const selectedChallengeRef = useRef(selectedChallengeId);
  selectedChallengeRef.current = selectedChallengeId;

  const updateSelectedChallenge = (challengeId) => {
    setSelectedChallengeId(challengeId);
    if (!isModal) {
      navigate("/map/" + id + "/" + challengeId, { replace: true });
    }
  };

  const editMapModal = useModal();
  const tagsOverviewModal = useModal(null, undefined, { actions: [ModalButtons.close] });
  const mapDataModal = useModal(
    undefined,
    !isModal
      ? () => {
          const cid = selectedChallengeRef.current;
          navigate("/map/" + id + (cid ? "/" + cid : ""), { replace: true });
        }
      : undefined,
  );

  useEffect(() => {
    if (openViewer) {
      mapDataModal.open();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [openViewer]);

  const handleMapDataOpen = useCallback(() => {
    mapDataModal.open();
    if (!isModal) {
      navigate("/map/" + id + "/view", { replace: true });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isModal, navigate, id]);

  const handleRoomNavigate = useCallback(
    (roomName) => {
      navigate("/map/" + id + "/view/" + encodeURIComponent(roomName), { replace: true });
    },
    [navigate, id],
  );

  const mapDataExists = mapDataExistsQuery.isSuccess;
  const mapDataLoading = mapDataExistsQuery.isLoading;

  if (query.isLoading) {
    return (
      <Box sx={{ p: { xs: 2, sm: 3 } }}>
        <LoadingSpinner />
      </Box>
    );
  } else if (query.isError) {
    return (
      <Box sx={{ p: { xs: 2, sm: 3 } }}>
        <ErrorDisplay error={query.error} />
      </Box>
    );
  }

  const map = getQueryData(query);
  const firstChallenge = map.challenges[0];
  const selectedChallenge = map.challenges.find((c) => c.id === selectedChallengeId) ?? firstChallenge;
  const campaign = map.campaign;
  const title = getMapName(map, campaign) + " - " + getCampaignName(map.campaign, t_g);

  const contentPadding = { px: isModal ? { xs: 1, sm: 1.5 } : { xs: 2, sm: 3 } };

  return (
    <Box sx={{ pb: { xs: 2, sm: 3 } }}>
      <HeadTitle title={title} />

      {/* Banner image - full width, fading into background */}
      <FadingMapBanner id={map.id} alt={getMapName(map, campaign, false)} />

      {/* Breadcrumbs */}
      {/* <Box sx={{ ...contentPadding, mb: 1.5 }}>
        <GoldberriesBreadcrumbs campaign={map.campaign} map={map} />
      </Box> */}

      {/* Map details grid */}
      <Box sx={{ ...contentPadding }}>
        <MapDetailsGrid
          map={map}
          mapDataExists={mapDataExists}
          mapDataLoading={mapDataLoading}
          onMapDataClick={handleMapDataOpen}
          onAllTagsClick={() => tagsOverviewModal.open()}
        />
      </Box>

      {map.note && (
        <Box sx={{ ...contentPadding, mt: 1.5 }}>
          <NoteDisclaimer note={map.note} title={t_sts("map_note")} />
        </Box>
      )}

      {/* Edit button */}
      {auth.hasHelperPriv && (
        <Box sx={{ ...contentPadding, mt: 1.5 }}>
          <Stack direction="row" alignItems="center" justifyContent="flex-end">
            <Button
              onClick={editMapModal.open}
              variant="outlined"
              size="small"
              startIcon={<FontAwesomeIcon icon={faEdit} />}
            >
              {t("buttons.edit")}
            </Button>
          </Stack>
        </Box>
      )}

      <Box sx={{ ...contentPadding }}>
        <Divider sx={{ my: 2 }}>
          <Chip label="Challenges" size="small" />
        </Divider>
      </Box>

      {selectedChallenge === null || selectedChallenge === undefined ? (
        <Box sx={{ ...contentPadding }}>
          <Typography variant="body1">{t("no_challenges")}</Typography>
        </Box>
      ) : (
        <Box sx={{ ...contentPadding }}>
          <Box sx={{ p: 1, border: "1px solid rgba(255,255,255,0.06)", borderRadius: 1 }}>
            <MapChallengeTabs
              selected={selectedChallenge.id}
              setSelected={updateSelectedChallenge}
              map={map}
            />
          </Box>
          {selectedChallenge.description && !selectedChallenge.is_rejected && (
            <NoteDisclaimer
              note={selectedChallenge.description}
              title={t_c("description")}
              sx={{ mt: 1, mb: 1 }}
            />
          )}
          <Stack direction="row" gap={1} alignItems="center" flexWrap="wrap" sx={{ my: 1 }}>
            <ObjectiveIcon
              objective={selectedChallenge.objective}
              challenge={selectedChallenge}
              height="1.3em"
            />
            <ChallengeFcIcon challenge={selectedChallenge} showClear height="1.3em" />
            {/* <span>{getChallengeFcShort(selectedChallenge)}</span> */}
            <DifficultyChip difficulty={selectedChallenge.difficulty} />
            <CalculatedFractionalTierChip challenge={selectedChallenge} />
            {selectedChallenge.reject_note && (
              <>
                {selectedChallenge.is_rejected && <VerificationStatusChip isVerified={false} size="small" />}
                <TooltipLineBreaks title={selectedChallenge.reject_note}>
                  <FontAwesomeIcon
                    color={selectedChallenge.is_rejected ? theme.palette.error.main : undefined}
                    icon={faExclamationTriangle}
                  />
                </TooltipLineBreaks>
              </>
            )}
            <LikeButton challengeId={selectedChallenge.id} />
            {!selectedChallenge.is_rejected && (
              <StyledLink
                to={"/submit/single-challenge/" + selectedChallenge.id}
                style={{ marginLeft: "auto", display: isMdScreen ? "block" : "none" }}
              >
                <Button variant="outlined" startIcon={<FontAwesomeIcon icon={faPlus} />} size="small">
                  {t("buttons.submit")}
                </Button>
              </StyledLink>
            )}
            <StyledLink
              to={"/challenge/" + selectedChallenge.id}
              style={{ marginLeft: isMdScreen && !selectedChallenge.is_rejected ? "0" : "auto" }}
            >
              <Button
                variant="text"
                startIcon={<FontAwesomeIcon icon={faArrowRightToBracket} />}
                size="small"
              >
                {t("buttons.view_challenge")}
              </Button>
            </StyledLink>
          </Stack>
          <ChallengeTagsSection
            key={"tags-" + selectedChallenge.id}
            challenge={{ ...selectedChallenge, map }}
            maxVisible={isSmScreen ? 6 : 4}
            sx={{ mb: 1 }}
          />
          {(settings.general.showPendingSubmissions ?? true) && (
            <ChallengePendingSubmissions
              key={"pending-" + selectedChallenge.id}
              challengeId={selectedChallenge.id}
            />
          )}
          <ChallengeSubmissionTable key={selectedChallenge.id} challenge={selectedChallenge} />
          {settings.general.showMedianTimeTaken && <MedianTimeTaken challenge={selectedChallenge} />}
          <Divider sx={{ my: 2 }}>
            <Chip label={t_c("difficulty_suggestions")} size="small" />
          </Divider>
          <div style={{ display: "flex", justifyContent: "center" }}>
            <SuggestedDifficultyChart challenge={selectedChallenge} />
          </div>
          <SuggestedDifficultyTierCounts challenge={selectedChallenge} sx={{ mt: 2 }} hideIfEmpty />
          <Changelog type="challenge" id={selectedChallenge.id} sx={{ mt: 2 }} />
        </Box>
      )}

      <Box sx={{ ...contentPadding }}>
        <Divider sx={{ my: 2 }} />
        <Changelog type="map" id={id} />
      </Box>

      <CustomModal modalHook={editMapModal} options={{ hideFooter: true }}>
        <FormMapWrapper id={id} onSave={editMapModal.close} />
      </CustomModal>
      <CustomModal modalHook={tagsOverviewModal} maxWidth="md">
        {tagsOverviewModal.isVisible && <MapTagsOverview map={map} />}
      </CustomModal>
      <CustomModal modalHook={mapDataModal} options={{ hideFooter: true }} maxWidth={false} fullWidth>
        <MapDataDialog
          mapId={id}
          campaignId={campaign?.id}
          initialRoom={initialRoom}
          onRoomNavigate={!isModal ? handleRoomNavigate : undefined}
        />
      </CustomModal>
    </Box>
  );
}

function MapDataDetailsRow({ mapDataExists, mapDataLoading, onClick }) {
  const { t } = useTranslation(undefined, { keyPrefix: "map" });

  const button = (
    <span>
      <Button
        onClick={mapDataExists ? onClick : undefined}
        variant="outlined"
        size="small"
        disabled={!mapDataExists && !mapDataLoading}
        startIcon={mapDataLoading ? <CircularProgress size={14} /> : <FontAwesomeIcon icon={faDatabase} />}
      >
        {t("buttons.map_data_view")}
      </Button>
    </span>
  );

  return (
    <DetailsRow label={t("info_boxes.map_data")} icon={<FontAwesomeIcon icon={faDatabase} fixedWidth />}>
      {!mapDataExists && !mapDataLoading ? (
        <Tooltip title={t("buttons.map_data_unavailable")} arrow>
          {button}
        </Tooltip>
      ) : (
        button
      )}
    </DetailsRow>
  );
}

//#region Map Details Grid
function MapDetailsGrid({ map, mapDataExists, mapDataLoading, onMapDataClick, onAllTagsClick }) {
  const campaign = map.campaign;

  const lobbyInfo = getMapLobbyInfo(map);
  const hasLobbyInfo = lobbyInfo !== null && (lobbyInfo.major !== undefined || lobbyInfo.minor !== undefined);
  const mapHasAuthor = map.author_gb_name !== null;

  const totalLikes = map.challenges.reduce((sum, challenge) => sum + challenge.likes, 0);
  const avgLikes = map.challenges.length > 0 ? (totalLikes / map.challenges.length).toFixed(1) : 0;

  const leftItems = [];
  const rightItems = [];

  leftItems.push(
    <CampaignDetailsRow key="campaign">
      <StyledLink to={"/campaign/" + campaign.id}>
        <ObjectName>{campaign.name}</ObjectName>
      </StyledLink>
    </CampaignDetailsRow>,
  );

  leftItems.push(
    <MapDetailsRow key="map">
      <Stack direction="row" alignItems="center" gap={0.75}>
        <ObjectName>{getMapName(map, campaign, false)}</ObjectName>
        {!map.is_progress && <MapNoProgressTooltip />}
      </Stack>
    </MapDetailsRow>,
  );

  leftItems.push(<CollectiblesDetailsRow key="collectibles" map={map} collectibles={map.collectibles} />);

  if (hasLobbyInfo) {
    rightItems.push(<LobbyDetailsRow key="lobby" lobbyInfo={lobbyInfo} />);
  }

  rightItems.push(<UrlDetailsRow key="url" campaign={campaign} map={map} />);

  if (mapHasAuthor) {
    rightItems.push(
      <AuthorDetailsRow key="author" author_gb_id={map.author_gb_id} author_gb_name={map.author_gb_name} />,
    );
  }

  rightItems.push(<GoldenChangesDetailsRow key="goldenchanges" map={map} />);
  rightItems.push(<LikesDetailsRow key="likes" total={totalLikes} average={avgLikes} />);
  rightItems.push(
    <MapDataDetailsRow
      key="mapdata"
      mapDataExists={mapDataExists}
      mapDataLoading={mapDataLoading}
      onClick={onMapDataClick}
    />,
  );

  // Maps with many collectibles already have a tall left column
  const tagsRow = <MapTagsDetailsRow key="tags" onClick={onAllTagsClick} />;
  if ((map.collectibles?.length ?? 0) < 8) leftItems.push(tagsRow);
  else rightItems.push(tagsRow);

  return <TwoColumnDetailsGrid leftItems={leftItems} rightItems={rightItems} />;
}

function MapTagsDetailsRow({ onClick }) {
  const { t } = useTranslation(undefined, { keyPrefix: "map" });
  return (
    <DetailsRow label={t("info_boxes.tags")} icon={<FontAwesomeIcon icon={faTags} fixedWidth />}>
      <Button onClick={onClick} variant="outlined" size="small" startIcon={<FontAwesomeIcon icon={faTags} />}>
        {t("buttons.all_tags")}
      </Button>
    </DetailsRow>
  );
}

// challenge.likes -> this displays the total and avg likes for all challenges in the map
export function LikesDetailsRow({ total, average }) {
  const { t } = useTranslation(undefined, { keyPrefix: "map.info_boxes" });

  const avgIcon = (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      width="16"
      height="16"
    >
      <circle cx="12" cy="12" r="6" />
      <line x1="6" y1="18" x2="18" y2="6" />
    </svg>
  );

  return (
    <DetailsRow label={t("total_likes")} icon={<FontAwesomeIcon icon={faHeart} fixedWidth />}>
      <Stack direction="row" alignItems="center" gap={0.5}>
        <Typography variant="body2">{total}</Typography>
        <Stack direction="row" alignItems="center" gap={0.0} sx={{ color: "text.secondary" }}>
          <Typography variant="body2">(</Typography>
          {avgIcon}
          <Typography variant="body2">{average}</Typography>
          <Typography variant="body2">)</Typography>
        </Stack>
      </Stack>
    </DetailsRow>
  );
}

function CollectiblesDetailsRow({ map, collectibles }) {
  const { t } = useTranslation(undefined, { keyPrefix: "map.info_boxes" });
  const auth = useAuth();
  const { mutate: postMap } = usePostMap();

  const objectiveToCollectible = { 1: 0, 2: 1, 9: 5 };
  const objectiveId = map?.challenges.length > 0 ? map?.challenges[0].objective_id : null;
  const collectible = objectiveToCollectible[objectiveId];
  const addDefaultCollectible = () => {
    postMap({
      ...map,
      collectibles: [[collectible + "", "", "", "", ""]],
    });
  };

  const content = [];
  if (collectibles === null) {
    content.push(
      <Typography key="unknown" variant="body2" color="text.secondary">
        {t("no_collectibles")}
      </Typography>,
    );
    if (map && auth.hasHelperPriv) {
      content.push(
        <Button
          key="add"
          variant="outlined"
          color="warning"
          size="small"
          onClick={addDefaultCollectible}
          disabled={collectible === undefined}
          sx={{ mt: 0.5 }}
        >
          Add default collectible
        </Button>,
      );
    }
  }
  if (collectibles) {
    collectibles.forEach((item, index) => {
      const coll = COLLECTIBLES.find((c) => c.value === item[0]);
      if (!coll) return;
      let collectibleNote = item[2] ? item[2] : null;
      if (item[4]) {
        const append = t("meaningful_collectibles", { count: item[4] });
        collectibleNote = collectibleNote ? collectibleNote + "\n" + append : append;
      }
      content.push(
        <Stack key={index} direction="row" gap={1} alignItems="center">
          <OtherIcon url={getCollectibleIcon(item[0], item[1])} />
          <Typography variant="body2">
            {getCollectibleName(item[0], item[1]) + " x" + (item[3] ? item[3] : "1")}
          </Typography>
          {collectibleNote && (
            <TooltipLineBreaks title={collectibleNote}>
              <FontAwesomeIcon icon={faInfoCircle} size="sm" />
            </TooltipLineBreaks>
          )}
        </Stack>,
      );
    });
  }

  return (
    <DetailsRow label={t("collectibles")} icon={<FontAwesomeIcon icon={faBasketShopping} fixedWidth />}>
      <Stack direction="column" gap={0.25}>
        {content}
      </Stack>
    </DetailsRow>
  );
}

function GoldenChangesDetailsRow({ map }) {
  const { t } = useTranslation(undefined, { keyPrefix: "map.info_boxes.golden_changes" });
  const { settings } = useAppSettings();
  const auth = useAuth();
  const [open, setOpen] = useState(false);
  const { mutate: postMap } = usePostMap();

  const setNoChanges = () => {
    postMap({
      ...map,
      golden_changes: null,
    });
  };

  const showChanges = open || settings.general.alwaysShowGoldenChanges;

  return (
    <DetailsRow label={t("label")} icon={<FontAwesomeIcon icon={faInfoCircle} fixedWidth />}>
      <Stack direction="row" gap={1} alignItems="center" flexWrap="wrap">
        {showChanges ? (
          <Typography variant="body2" sx={{ whiteSpace: "pre-line", wordBreak: "break-word" }}>
            {map.golden_changes ?? t("no_changes")}
          </Typography>
        ) : (
          <Button
            variant="outlined"
            size="small"
            onClick={() => setOpen(true)}
            sx={{ py: 0, px: 1, minWidth: 0, fontSize: "0.8rem" }}
          >
            {t("show")}
          </Button>
        )}
        {auth.hasHelperPriv && map.golden_changes === "Unknown" && (
          <Button
            variant="outlined"
            color="warning"
            size="small"
            onClick={setNoChanges}
            sx={{ py: 0, px: 1, minWidth: 0, fontSize: "0.8rem" }}
          >
            Set to "No changes"
          </Button>
        )}
      </Stack>
    </DetailsRow>
  );
}
//#endregion

//controlled property: selected challenge ID
function MapChallengeTabs({ selected, setSelected, map }) {
  //If too many challenges, instead render as select dropdown
  if (map.challenges.length > 5) {
    return (
      <Select
        value={selected}
        fullWidth
        onChange={(e) => setSelected(e.target.value)}
        MenuProps={{ disableScrollLock: true }}
      >
        {map.challenges.map((challenge) => (
          <MenuItem key={challenge.id} value={challenge.id}>
            <ObjectName>{getChallengeNameShort(challenge, true)}</ObjectName>
          </MenuItem>
        ))}
      </Select>
    );
  }
  return (
    <Stack direction="row" gap={1} flexWrap="wrap">
      {map.challenges.map((challenge) => (
        <Button
          key={challenge.id}
          onClick={() => setSelected(challenge.id)}
          variant={selected === challenge.id ? "contained" : "outlined"}
          sx={{ whiteSpace: "nowrap", textDecoration: challenge.is_rejected ? "line-through" : undefined }}
        >
          <ObjectName>{getChallengeNameShort(challenge, true, true, false)}</ObjectName>
        </Button>
      ))}
    </Stack>
  );
}
