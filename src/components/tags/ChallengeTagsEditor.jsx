import { faChevronDown, faMinus, faPen, faPlus, faTags } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  Box,
  Button,
  ButtonBase,
  Divider,
  Menu,
  MenuItem,
  Stack,
  Tooltip,
  Typography,
} from "@mui/material";
import { useTheme } from "@emotion/react";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { toast } from "react-toastify";

import { useAuth } from "../../hooks/AuthProvider";
import { useAppSettings } from "../../hooks/AppSettingsProvider";
import { useRestriction } from "../../hooks/useRestriction";
import { RESTRICTIONS } from "../../pages/Account";
import {
  getQueryData,
  useGetChallengeTagCounts,
  useGetMapTagAssignments,
  useGetTagAssignment,
  usePostTagAssignment,
} from "../../hooks/useApi";
import { CustomModal, useModal } from "../../hooks/useModal";
import { ErrorDisplay, LoadingSpinner, SegmentedChip, safeAlpha, safeLighten } from "../basic";
import { ChallengeFcIcon, ChallengeInline, ObjectiveIcon, RestrictionNotice } from "../goldberries";
import { getChallengeNameShort } from "../../util/data_util";

import { ChallengeTagChips } from "./ChallengeTagChips";
import { TagsEditor } from "./TagsEditor";
import { allowsNegativeVotes, useTagLookup } from "./tag_util";

//#region ChallengeTagsSection
// Tag chips of a challenge plus a button for the current player to add/edit their own tags
export function ChallengeTagsSection({
  challenge,
  counts = null,
  maxVisible = 8,
  showIcon = true,
  highlightedValueIds = null,
  sortHighlightedFirst = true,
  hideOutvoted,
  emptyText,
  sx,
}) {
  const { t } = useTranslation(undefined, { keyPrefix: "tags" });
  const auth = useAuth();
  const { settings } = useAppSettings();
  const editModal = useModal();

  const canEdit = auth.hasPlayerClaimed && !challenge.is_rejected;

  return (
    <Stack direction="row" alignItems="center" gap={0.75} flexWrap="wrap" sx={sx}>
      {showIcon && <FontAwesomeIcon icon={faTags} style={{ opacity: 0.7 }} />}
      {/* display: contents lets the chips wrap within this row, instead of their own wrapping box taking up a full line */}
      <ChallengeTagChips
        challengeId={challenge.id}
        counts={counts}
        maxVisible={maxVisible}
        highlightedValueIds={highlightedValueIds}
        sortHighlightedFirst={sortHighlightedFirst}
        hideOutvoted={hideOutvoted ?? !settings.general.alwaysShowOutvotedTags}
        emptyText={emptyText === undefined ? t("no_tags") : emptyText}
        sx={{ display: "contents" }}
      />
      {canEdit && (
        <>
          <EditTagsChip challengeId={challenge.id} playerId={auth.user.player.id} onClick={editModal.open} />
          <ChallengeTagsEditorModal
            modalHook={editModal}
            challenge={challenge}
            player={auth.user.player}
          />
        </>
      )}
    </Stack>
  );
}
//#endregion

//#region EditTagsChip
function EditTagsChip({ challengeId, playerId, onClick }) {
  const { t } = useTranslation(undefined, { keyPrefix: "tags" });
  const theme = useTheme();
  const query = useGetTagAssignment(challengeId, playerId);
  const { isRestricted, message } = useRestriction(RESTRICTIONS.add_tags);
  const assignment = getQueryData(query);
  const hasTags =
    (assignment?.tag_value_ids?.length ?? 0) + (assignment?.negative_tag_value_ids?.length ?? 0) > 0;
  const color = theme.palette.primary.main;
  // Restricted players can still remove their own tags, so only block the chip if there is nothing to remove
  const isDisabled = isRestricted && !hasTags;

  const chip = (
    <SegmentedChip
      onClick={() => onClick()}
      disabled={isDisabled}
      segments={[
        {
          key: "icon",
          label: <FontAwesomeIcon icon={hasTags ? faPen : faPlus} size="sm" />,
          color: safeLighten(color, 0.45),
        },
        { key: "text", label: hasTags ? t("edit") : t("add"), color, sx: { fontWeight: 500 } },
      ]}
    />
  );
  if (!isDisabled) return chip;
  return (
    <Tooltip title={message} arrow placement="top">
      {chip}
    </Tooltip>
  );
}
//#endregion

//#region ChallengeTagsEditorModal
export function ChallengeTagsEditorModal({ modalHook, challenge, player }) {
  return (
    <CustomModal modalHook={modalHook} maxWidth="md" options={{ hideFooter: true }}>
      {modalHook.isVisible && (
        <ChallengeTagsEditor challenge={challenge} player={player} onClose={modalHook.close} />
      )}
    </CustomModal>
  );
}
//#endregion

//#region ChallengeTagsEditor
function ChallengeTagsEditor({ challenge, player, onClose }) {
  const { t } = useTranslation(undefined, { keyPrefix: "tags.editor_modal" });
  const { t: t_m } = useTranslation(undefined, { keyPrefix: "general.modals.buttons" });
  const auth = useAuth();
  const [value, setValue] = useState(null);
  const [negativeValue, setNegativeValue] = useState(null);
  const challengeId = challenge.id;
  const query = useGetTagAssignment(challengeId, player.id);
  const countsQuery = useGetChallengeTagCounts(challengeId);
  const { mutate: saveTags, isLoading: isSaving } = usePostTagAssignment((data) => {
    setValue(data.tag_value_ids);
    setNegativeValue(data.negative_tag_value_ids);
    toast.success(t("feedback.saved"));
    onClose();
  });
  const { isRestricted } = useRestriction(RESTRICTIONS.add_tags);
  const { lookup } = useTagLookup();

  const assignment = getQueryData(query);
  useEffect(() => {
    if (assignment && value === null) {
      setValue(assignment.tag_value_ids);
      setNegativeValue(assignment.negative_tag_value_ids ?? []);
    }
  }, [assignment]);

  const isReady = value !== null && negativeValue !== null;
  const serverCounts = getQueryData(countsQuery);
  const previewCounts =
    isReady && serverCounts ? getPreviewCounts(serverCounts, assignment, value, negativeValue) : null;

  // Voting for a value removes the vote against it and vice versa
  const onChangeValue = (ids) => {
    setValue(ids);
    setNegativeValue(negativeValue.filter((id) => !ids.includes(id)));
  };
  const toggleNegative = (valueId) => {
    if (negativeValue.includes(valueId)) {
      setNegativeValue(negativeValue.filter((id) => id !== valueId));
    } else {
      setNegativeValue([...negativeValue, valueId]);
      setValue(value.filter((id) => id !== valueId));
    }
  };

  const canAssign = ({ tag, category }) =>
    !category.is_archived && (tag.is_player_assignable || auth.hasHelperPriv);
  // Only values someone else voted for can be voted against
  const hasOtherVotes = (valueId) => {
    const serverEntry = serverCounts?.find((c) => c.tag_value_id === valueId);
    const ownPositive = assignment?.tag_value_ids.includes(valueId) ? 1 : 0;
    return !!serverEntry && serverEntry.count + (serverEntry.negative ?? 0) - ownPositive > 0;
  };

  const copyTagsFrom = (source) => {
    const isAssignable = (id) => !!lookup.valuesById[id] && canAssign(lookup.valuesById[id]);
    const newValue = [
      ...value.filter((id) => !isAssignable(id)),
      ...source.tag_value_ids.filter((id) => isAssignable(id)),
    ];
    const copiedNegative = source.negative_tag_value_ids.filter(
      (id) => isAssignable(id) && allowsNegativeVotes(lookup.valuesById[id].tag) && hasOtherVotes(id),
    );
    const newNegativeValue = [...new Set([...negativeValue, ...copiedNegative])].filter(
      (id) => !newValue.includes(id),
    );
    const isUnchanged = hasSameIds(value, newValue) && hasSameIds(negativeValue, newNegativeValue);
    setValue(newValue);
    setNegativeValue(newNegativeValue);
    toast.info(
      t(isUnchanged ? "feedback.already_same" : "feedback.copied", {
        challenge: getChallengeNameShort(source.challenge, true),
      }),
    );
  };

  const getNegativeSegment = (entry) => {
    const { tag, tag_value_id: valueId } = entry;
    if (!allowsNegativeVotes(tag) || !canAssign(entry)) return null;
    const isNegative = negativeValue.includes(valueId);
    if (!isNegative && !hasOtherVotes(valueId)) return null;
    return {
      key: "negative",
      color: "transparent",
      label: (
        <NegativeVoteButton
          isNegative={isNegative}
          disabled={isSaving || (isRestricted && !isNegative)}
          onClick={() => toggleNegative(valueId)}
        />
      ),
      sx: { p: 0 },
    };
  };

  const onSave = () => {
    saveTags({
      challenge_id: challengeId,
      player_id: player.id,
      tag_value_ids: value,
      negative_tag_value_ids: negativeValue,
    });
  };

  return (
    <Stack direction="column" gap={2}>
      <Stack direction="row" alignItems="center" justifyContent="space-between" gap={1} flexWrap="wrap">
        <ChallengeInline challenge={challenge} showChallenge />
        {!isRestricted && (
          <CopyTagsButton
            challenge={challenge}
            player={player}
            disabled={!isReady || !serverCounts || !lookup || isSaving}
            onCopy={copyTagsFrom}
          />
        )}
      </Stack>
      <Divider />
      <RestrictionNotice restriction={RESTRICTIONS.add_tags} />
      <Box>
        <Typography variant="subtitle2" gutterBottom>
          {t("current_tags")}
        </Typography>
        {countsQuery.isError ? (
          <ErrorDisplay error={countsQuery.error} />
        ) : previewCounts === null ? (
          <LoadingSpinner size="small" />
        ) : (
          <ChallengeTagChips
            challengeId={challengeId}
            counts={previewCounts}
            maxVisible={null}
            clickable={false}
            emptyText={t("no_tags")}
            getChipTrailingSegment={getNegativeSegment}
          />
        )}
      </Box>
      <Divider />
      {query.isLoading || !isReady ? (
        query.isError ? (
          <ErrorDisplay error={query.error} />
        ) : (
          <LoadingSpinner />
        )
      ) : (
        <TagsEditor
          value={value}
          onChange={onChangeValue}
          canEditTeamTags={auth.hasHelperPriv}
          disabled={isSaving}
          allowedValueIds={isRestricted ? (assignment?.tag_value_ids ?? []) : null}
          negativeValueIds={negativeValue}
        />
      )}
      <Divider />
      <Stack direction="row" justifyContent="flex-end" gap={1}>
        <Button variant="outlined" onClick={() => onClose(true)}>
          {t_m("cancel")}
        </Button>
        <Button variant="contained" onClick={onSave} disabled={!isReady || isSaving}>
          {t_m("save")}
        </Button>
      </Stack>
    </Stack>
  );
}
//#endregion

//#region CopyTagsButton
// Only shown if the player has tagged other challenges on the same map
function CopyTagsButton({ challenge, player, disabled, onCopy }) {
  const { t } = useTranslation(undefined, { keyPrefix: "tags.editor_modal" });
  const [anchorEl, setAnchorEl] = useState(null);
  const query = useGetMapTagAssignments(challenge.map_id, player.id);

  const sources = (getQueryData(query) ?? []).filter((source) => source.challenge_id !== challenge.id);
  if (sources.length === 0) return null;

  const onSelect = (source) => {
    setAnchorEl(null);
    onCopy(source);
  };

  return (
    <>
      <Button
        variant="outlined"
        size="small"
        endIcon={<FontAwesomeIcon icon={faChevronDown} size="xs" />}
        disabled={disabled}
        aria-haspopup="menu"
        aria-expanded={anchorEl !== null}
        sx={{ ml: "auto" }}
        onClick={(event) => setAnchorEl(event.currentTarget)}
      >
        {t("copy_tags")}
      </Button>
      <Menu
        disableScrollLock
        anchorEl={anchorEl}
        open={anchorEl !== null}
        onClose={() => setAnchorEl(null)}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
        transformOrigin={{ vertical: "top", horizontal: "right" }}
        slotProps={{ paper: { sx: { maxHeight: 400 } } }}
      >
        {sources.map((source) => (
          <MenuItem
            key={source.challenge_id}
            onClick={() => onSelect(source)}
            sx={{ gap: 0.75, whiteSpace: "normal" }}
          >
            <ObjectiveIcon objective={source.challenge.objective} challenge={source.challenge} height="1.1em" />
            <span>{getChallengeNameShort(source.challenge, true, false)}</span>
            <ChallengeFcIcon showClear allowTextIcons challenge={source.challenge} height="1.1em" />
          </MenuItem>
        ))}
      </Menu>
    </>
  );
}
//#endregion

//#region NegativeVoteButton
function NegativeVoteButton({ isNegative, disabled, onClick }) {
  const { t } = useTranslation(undefined, { keyPrefix: "tags.editor_modal" });
  const theme = useTheme();
  const color = theme.palette.error.main;
  return (
    <Tooltip title={isNegative ? t("remove_negative") : t("add_negative")} arrow placement="top">
      <Box component="span" sx={{ display: "flex", alignSelf: "stretch" }}>
        <ButtonBase
          onClick={onClick}
          disabled={disabled}
          aria-label={isNegative ? t("remove_negative") : t("add_negative")}
          aria-pressed={isNegative}
          sx={{
            px: 1,
            backgroundColor: isNegative ? color : safeAlpha(color, 0.15),
            color: isNegative ? theme.palette.error.contrastText : color,
            borderLeft: `1px solid ${safeAlpha(color, 0.6)}`,
            "&:hover": { filter: "brightness(1.2)" },
            "&.Mui-disabled": { opacity: 0.5 },
          }}
        >
          <FontAwesomeIcon icon={faMinus} size="sm" fixedWidth />
        </ButtonBase>
      </Box>
    </Tooltip>
  );
}
//#endregion

//#region Utility Functions
function hasSameIds(a, b) {
  return a.length === b.length && a.every((id) => b.includes(id));
}

// Applies the player's unsaved changes to the challenge's tag counts, so the chips show the result of saving
function getPreviewCounts(serverCounts, assignment, value, negativeValue) {
  const savedPositive = new Set(assignment?.tag_value_ids ?? []);
  const savedNegative = new Set(assignment?.negative_tag_value_ids ?? []);
  const positive = new Set(value);
  const negative = new Set(negativeValue);
  const byValueId = {};
  for (const entry of serverCounts) {
    const negativeCount = entry.negative ?? 0;
    byValueId[entry.tag_value_id] = { positive: entry.count + negativeCount, negative: negativeCount };
  }
  for (const id of new Set([...savedPositive, ...savedNegative, ...positive, ...negative])) {
    const entry = byValueId[id] ?? (byValueId[id] = { positive: 0, negative: 0 });
    entry.positive += (positive.has(id) ? 1 : 0) - (savedPositive.has(id) ? 1 : 0);
    entry.negative += (negative.has(id) ? 1 : 0) - (savedNegative.has(id) ? 1 : 0);
  }
  return Object.entries(byValueId)
    .filter(([, entry]) => entry.positive > 0 || entry.negative > 0)
    .map(([id, entry]) => ({
      tag_value_id: Number(id),
      count: entry.positive - entry.negative,
      negative: entry.negative,
    }));
}
//#endregion
