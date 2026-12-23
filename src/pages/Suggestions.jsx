import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useTheme } from "@emotion/react";
import { useLocalStorage } from "@uidotdev/usehooks";
import { useDebounce } from "@uidotdev/usehooks";
import {
  Box,
  Button,
  Dialog,
  DialogContent,
  Grid,
  Stack,
  Tooltip,
  Typography,
} from "@mui/material";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faArrowRight,
  faCircleCheck,
  faCircleXmark,
  faClock,
  faEye,
  faEyeSlash,
  faPlus,
  faQuestionCircle,
} from "@fortawesome/free-solid-svg-icons";

import { useDeleteSuggestion } from "../hooks/useApi";
import { useAuth } from "../hooks/AuthProvider";
import { useRestriction } from "../hooks/useRestriction";
import { BasicContainerBox, HeadTitle, ObjectName, StyledLink } from "../components/basic";
import {
  ChallengeFcIcon,
  DifficultyChip,
  ObjectiveIcon,
  RestrictionNotice,
} from "../components/goldberries";
import { CustomModal, ModalButtons, useModal } from "../hooks/useModal";
import {
  getChallengeCampaign,
  getChallengeSuffix,
  getMapNameClean,
  getNavigatorLanguage,
  isSuggestionVoteLocked,
  areSuggestionVotesHidden,
} from "../util/data_util";
import { SUGGESTION_VOTE_HIDE_HOURS } from "../util/constants";
import { jsonDateToJsDate } from "../util/util";
import {
  SuggestionsList,
  SuggestionsSearch,
} from "../components/suggestions_page/SuggestionsList";
import { ViewSuggestionModal } from "../components/suggestions_page/ViewSuggestionModal";
import { CreateSuggestionModal } from "../components/suggestions_page/CreateSuggestionModal";

import { RESTRICTIONS } from "./Account";

//#region Main Page Component

export function PageSuggestions({}) {
  const { t } = useTranslation(undefined, { keyPrefix: "suggestions" });
  const auth = useAuth();
  const { id } = useParams();
  const navigate = useNavigate();
  const [type, setType] = useLocalStorage("search_filter_type", "all");
  const [tab, setTab] = useLocalStorage("search_filter_tab", "active");
  const [search, setSearch] = useLocalStorage("suggestions_search", "");
  const searchDebounced = useDebounce(search, 500);
  const { isRestricted: createRestricted } = useRestriction(
    RESTRICTIONS.create_suggestion,
  );

  const newSuggestion = () => {
    modalRefs.create.current.open();
  };

  const onCloseSuggestion = () => {
    navigate("/suggestions");
  };
  const openSuggestion = (id) => {
    navigate("/suggestions/" + id);
  };

  const modalRefs = {
    create: useRef(),
    delete: useRef(),
    view: useRef(),
  };
  modalRefs.view.current = openSuggestion;

  const filterOptions = [
    { value: "all", label: t("filter.all") },
    { value: "general", label: t("filter.general") },
    { value: "challenge", label: t("filter.challenge") },
    { value: "challenge_own", label: t("filter.challenge_own") },
  ];
  const stateOptions = [
    { value: "active", label: t("active") },
    { value: "undecided", label: t("undecided") },
    { value: "expired", label: t("expired") },
  ];
  const tabExpiredValue =
    tab === "expired" ? true : tab === "undecided" ? null : false;

  return (
    <BasicContainerBox modern maxWidth="md">
      <HeadTitle title={t("title")} />
      <Grid container rowGap={1}>
        <Grid item xs={12} sm>
          <Typography variant="h4">{t("header")}</Typography>
        </Grid>
        <Grid
          item
          xs={12}
          sm="auto"
          sx={{ display: "flex", gap: 1, alignItems: "flex-start" }}
        >
          {auth.hasHelperPriv && <RevealVotesButton />}
          {auth.hasPlayerClaimed && (
            <Button
              variant="contained"
              startIcon={<FontAwesomeIcon icon={faPlus} />}
              onClick={newSuggestion}
              disabled={createRestricted}
            >
              {t("buttons.create")}
            </Button>
          )}
        </Grid>
      </Grid>
      {auth.hasPlayerClaimed && (
        <RestrictionNotice
          restriction={RESTRICTIONS.create_suggestion}
          sx={{ my: 1 }}
        />
      )}
      <Typography variant="body2" sx={{ mb: 1 }}>
        {t("language_info")}
      </Typography>

      <RadioButtonsGroup
        title={t("filter_by_type")}
        options={filterOptions}
        value={type}
        onChange={(v) => setType(v)}
      />
      <RadioButtonsGroup
        title={t("filter_by_state")}
        options={stateOptions}
        value={tab}
        onChange={(v) => setTab(v)}
      />
      <SuggestionsSearch search={search} setSearch={setSearch} />
      <SuggestionsList
        expired={tabExpiredValue}
        defaultPerPage={25}
        modalRefs={modalRefs}
        filterType={type}
        tab={tab}
        search={searchDebounced}
      />

      <SuggestionsModalContainer
        modalRefs={modalRefs}
        suggestionId={id}
        closeModal={onCloseSuggestion}
      />
    </BasicContainerBox>
  );
}

//#endregion

//#region Modal Container

function SuggestionsModalContainer({ modalRefs, suggestionId, closeModal }) {
  const { t } = useTranslation(undefined, {
    keyPrefix: "suggestions.modals.delete",
  });
  const { mutate: deleteSuggestion } = useDeleteSuggestion();

  const createSuggestionModal = useModal();
  const deleteSuggestionModal = useModal(null, (cancelled, data) => {
    if (cancelled) return;
    deleteSuggestion(data.id);
  });

  // Setting the refs
  modalRefs.create.current = createSuggestionModal;
  modalRefs.delete.current = deleteSuggestionModal;

  return (
    <>
      <CustomModal
        modalHook={createSuggestionModal}
        maxWidth="sm"
        options={{ hideFooter: true }}
      >
        <CreateSuggestionModal
          id={createSuggestionModal.data}
          onSuccess={createSuggestionModal.close}
        />
      </CustomModal>

      <Dialog
        onClose={closeModal}
        open={suggestionId !== undefined}
        maxWidth="md"
        fullWidth
        disableScrollLock
        disableRestoreFocus
      >
        <DialogContent dividers>
          {suggestionId !== undefined && (
            <ViewSuggestionModal id={suggestionId} />
          )}
        </DialogContent>
      </Dialog>

      <CustomModal
        modalHook={deleteSuggestionModal}
        options={{ title: t("title") }}
        actions={[ModalButtons.cancel, ModalButtons.delete]}
      >
        <Typography variant="body1">{t("info")}</Typography>
      </CustomModal>
    </>
  );
}

//#endregion

//#region Shared Components (used by multiple files)

export function DifficultyMoveDisplay({ from, to, ...props }) {
  return (
    <Stack direction="row" gap={1} alignItems="center" {...props}>
      {from && <DifficultyChip difficulty={from} />}
      <FontAwesomeIcon icon={faArrowRight} />
      {to && <DifficultyChip difficulty={to} />}
    </Stack>
  );
}

export function SuggestionName({ suggestion, expired }) {
  const { t } = useTranslation(undefined, { keyPrefix: "suggestions.name" });
  const { t: t_g } = useTranslation(undefined, { keyPrefix: "general" });
  const theme = useTheme();
  const challenge = suggestion.challenge;
  const map = challenge?.map;
  const campaign = getChallengeCampaign(challenge);
  const sameMapName =
    suggestion.challenge_id !== null &&
    challenge.map_id !== null &&
    map.name === campaign.name;

  return (
    <Stack direction="column" gap={0}>
      <Stack direction="row" gap={1} alignItems="center">
        {suggestion.challenge_id === null ? (
          <>
            <Typography variant="h6">{t("general")}</Typography>
          </>
        ) : (
          <>
            <Stack direction="column" gap={1}>
              <StyledLink
                to={"/challenge/" + challenge.id}
                onClick={(e) => e.stopPropagation()}
              >
                <Typography variant="h6">
                  <ObjectName>
                    {getMapNameClean(map, campaign, t_g, true)}
                    {getChallengeSuffix(challenge) &&
                      " [" + getChallengeSuffix(challenge) + "]"}
                  </ObjectName>
                </Typography>
              </StyledLink>
            </Stack>
            <ObjectiveIcon
              objective={challenge.objective}
              challenge={challenge}
              height="1.2em"
            />
            <ChallengeFcIcon challenge={challenge} height="1.4em" />
          </>
        )}
        {suggestion.is_verified !== false &&
          (expired === true || expired === null) && (
            <SuggestionAcceptedIcon isAccepted={suggestion.is_accepted} />
          )}
        {suggestion.is_verified === null && (
          <Tooltip title={t("pending")} arrow placement="top">
            <FontAwesomeIcon icon={faEyeSlash} />
          </Tooltip>
        )}
        {suggestion.is_verified === false && (
          <Tooltip title={t("rejected")} arrow placement="top">
            <FontAwesomeIcon
              icon={faCircleXmark}
              color={theme.palette.error.main}
            />
          </Tooltip>
        )}
      </Stack>

      {suggestion.challenge_id !== null && (
        <Stack
          direction="row"
          gap={1}
          alignItems="center"
          sx={{
            pl: {
              xs: 0,
              sm: 0,
            },
            color: theme.palette.text.secondary,
          }}
        >
          <ObjectName>
            {sameMapName
              ? t("same_map", { author: campaign.author_gb_name })
              : t("different_map", {
                  campaign: campaign.name,
                  author: campaign.author_gb_name,
                })}
          </ObjectName>
        </Stack>
      )}
    </Stack>
  );
}

const SUGGESTION_ACTIVE_DURATION_MS = 7 * 24 * 60 * 60 * 1000;

export function isSuggestionExpired(suggestion) {
  return (
    suggestion.is_accepted !== null ||
    suggestion.is_verified === false ||
    (suggestion.date_verified !== null &&
      suggestion.date_verified !== undefined &&
      jsonDateToJsDate(suggestion.date_verified).getTime() <=
        Date.now() - SUGGESTION_ACTIVE_DURATION_MS)
  );
}

export function useSuggestionVoteLock(suggestion) {
  const now = useSuggestionVoteLockTimer(suggestion);
  return suggestion ? isSuggestionVoteLocked(suggestion, now) : false;
}

export function useSuggestionVotesHidden(suggestion) {
  const now = useSuggestionVoteLockTimer(suggestion);
  return suggestion ? areSuggestionVotesHidden(suggestion, now) : false;
}

// Re-renders once the vote lock of the suggestion runs out
function useSuggestionVoteLockTimer(suggestion) {
  const [now, setNow] = useState(Date.now);

  useEffect(() => {
    setNow(Date.now());
    if (!suggestion?.date_verified || !isSuggestionVoteLocked(suggestion))
      return;

    const unlockAt =
      jsonDateToJsDate(suggestion.date_verified).getTime() +
      SUGGESTION_VOTE_HIDE_HOURS * 60 * 60 * 1000;
    const timeout = setTimeout(() => setNow(Date.now()), unlockAt - Date.now());
    return () => clearTimeout(timeout);
  }, [suggestion?.date_verified]);

  return now;
}

// Helper+ override to see vote counts on locked suggestions. Intentionally kept in memory only,
// so it resets on page reload.
const REVEAL_VOTES_DURATION_MINUTES = 10;
let revealVotesUntil = 0;
const revealVotesListeners = new Set();

function setRevealVotesUntil(value) {
  revealVotesUntil = value;
  revealVotesListeners.forEach((listener) => listener());
}

function subscribeRevealVotes(listener) {
  revealVotesListeners.add(listener);
  return () => revealVotesListeners.delete(listener);
}

export function useRevealVotes() {
  const auth = useAuth();
  const until = useSyncExternalStore(
    subscribeRevealVotes,
    () => revealVotesUntil,
  );
  const [now, setNow] = useState(Date.now);

  useEffect(() => {
    setNow(Date.now());
    if (until <= Date.now()) return;
    const timeout = setTimeout(() => setNow(Date.now()), until - Date.now());
    return () => clearTimeout(timeout);
  }, [until]);

  return auth.hasHelperPriv && now < until;
}

function RevealVotesButton() {
  const { t } = useTranslation(undefined, { keyPrefix: "suggestions.buttons" });
  const revealed = useRevealVotes();
  const [now, setNow] = useState(Date.now());

  useEffect(() => {
    if (!revealed) return;
    const interval = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(interval);
  }, [revealed]);

  const toggle = () => {
    setRevealVotesUntil(
      revealed ? 0 : Date.now() + REVEAL_VOTES_DURATION_MINUTES * 60 * 1000,
    );
  };
  const minutesLeft = Math.max(1, Math.ceil((revealVotesUntil - now) / 60000));

  return (
    <Tooltip
      title={t("reveal_votes_tooltip", {
        count: REVEAL_VOTES_DURATION_MINUTES,
      })}
      arrow
    >
      <Button
        variant={revealed ? "contained" : "outlined"}
        color="warning"
        startIcon={<FontAwesomeIcon icon={revealed ? faEyeSlash : faEye} />}
        onClick={toggle}
      >
        {revealed
          ? t("hide_votes", { minutes: minutesLeft })
          : t("reveal_votes")}
      </Button>
    </Tooltip>
  );
}

export function SuggestionCountdown({ suggestion, ...props }) {
  const { t } = useTranslation(undefined, {
    keyPrefix: "suggestions.countdown",
  });
  const theme = useTheme();
  const [now, setNow] = useState(Date.now());

  useEffect(() => {
    const interval = setInterval(() => setNow(Date.now()), 60 * 1000);
    return () => clearInterval(interval);
  }, []);

  if (!suggestion.date_verified) return null;

  const endTime =
    jsonDateToJsDate(suggestion.date_verified).getTime() +
    SUGGESTION_ACTIVE_DURATION_MS;
  const diff = endTime - now;
  if (diff <= 0) return null;

  return (
    <Tooltip
      title={t("tooltip", {
        date: new Date(endTime).toLocaleString(getNavigatorLanguage()),
      })}
      arrow
      placement="top"
    >
      <Stack
        direction="row"
        gap={0.5}
        alignItems="center"
        sx={{ color: theme.palette.text.secondary, whiteSpace: "nowrap" }}
        {...props}
      >
        <FontAwesomeIcon icon={faClock} />
        <Typography variant="body2">
          {t("label", { time: getShorthandTimeLeft(diff, t) })}
        </Typography>
      </Stack>
    </Tooltip>
  );
}

function getShorthandTimeLeft(diffMs, t) {
  const totalMinutes = Math.floor(diffMs / 60000);
  const days = Math.floor(totalMinutes / (60 * 24));
  const hours = Math.floor((totalMinutes % (60 * 24)) / 60);
  const minutes = totalMinutes % 60;
  if (days > 0) return t("days_hours", { days, hours });
  if (hours > 0) return t("hours_minutes", { hours, minutes });
  return t("minutes", { minutes });
}

export function SuggestionAcceptedIcon({ isAccepted, height = "1.5em" }) {
  const { t } = useTranslation(undefined, { keyPrefix: "suggestions.icon" });
  const theme = useTheme();

  if (isAccepted === null)
    return (
      <Tooltip title={t("undecided")} arrow placement="top">
        <FontAwesomeIcon icon={faQuestionCircle} height={height} />
      </Tooltip>
    );

  const acceptedText = t(isAccepted ? "accepted" : "rejected");
  const icon = isAccepted === true ? faCircleCheck : faCircleXmark;
  const color = isAccepted
    ? theme.palette.success.main
    : theme.palette.error.main;
  return (
    <Tooltip title={acceptedText} arrow placement="top">
      <FontAwesomeIcon icon={icon} color={color} height={height} />
    </Tooltip>
  );
}

export function CharsCountLabel({ text, minChars = -1, maxChars }) {
  const { t } = useTranslation(undefined, {
    keyPrefix: "components.chars_count_label",
  });
  text = text ?? "";
  const length = text.length;
  const color =
    length < minChars || length > maxChars ? "error" : "text.secondary";
  return (
    <Typography variant="caption" color={color}>
      {t("label", { count: length, max: maxChars })}
    </Typography>
  );
}

export function SuggestionCommentDisplay({
  comment,
  maxChars,
  expandable = false,
  ...props
}) {
  const { t } = useTranslation(undefined, { keyPrefix: "general" });
  const [expanded, setExpanded] = useState(false);
  if (!comment) return "-";

  const truncated =
    maxChars !== undefined ? truncateAtWord(comment, maxChars) : comment;
  const isTruncated = truncated !== comment;
  const showFull = expanded || !isTruncated;

  return (
    <Box component="span" sx={{ whiteSpace: "pre-wrap" }} {...props}>
      {showFull ? comment : truncated + "..."}
      {isTruncated && expandable && (
        <>
          {" "}
          <Box
            component="span"
            onClick={() => setExpanded((prev) => !prev)}
            sx={{
              color: "primary.main",
              cursor: "pointer",
              fontWeight: "bold",
              whiteSpace: "nowrap",
              "&:hover": { textDecoration: "underline" },
            }}
          >
            {expanded ? t("show_less") : t("show_more")}
          </Box>
        </>
      )}
    </Box>
  );
}

//#endregion

//#region Helper Components

function RadioButtonsGroup({
  title,
  options,
  value,
  onChange,
  color = "primary",
  sx = {},
  ...props
}) {
  const variantUnselected = "outlined";
  const variantSelected = "contained";
  return (
    <Stack direction="column" gap={0} sx={{ mb: 0, ...sx }} {...props}>
      <Typography variant="h6">{title}</Typography>
      <Stack
        direction="row"
        gap={2}
        alignItems="center"
        sx={{ mb: 1 }}
        flexWrap="wrap"
      >
        {options.map((option) => (
          <Button
            key={option.value}
            variant={
              value === option.value ? variantSelected : variantUnselected
            }
            color={color}
            onClick={() => onChange(option.value)}
          >
            {option.label}
          </Button>
        ))}
      </Stack>
    </Stack>
  );
}
//#endregion

//#region Utils

// Cuts the text at the last word before maxChars characters. Returns the text unchanged if it is short enough.
function truncateAtWord(text, maxChars) {
  if (text.length <= maxChars) return text;
  const cut = text.slice(0, maxChars);
  // Cut lands exactly on a word boundary
  if (/\s/.test(text[maxChars])) return cut.trimEnd();
  // Drop the partial last word, unless the whole text is a single word
  const trimmed = cut.replace(/\s+\S*$/, "");
  return (trimmed === "" ? cut : trimmed).trimEnd();
}

//#endregion
