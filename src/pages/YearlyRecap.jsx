import {
  Box,
  Chip,
  CircularProgress,
  Grid,
  MenuItem,
  Stack,
  TextField,
  Tooltip,
  Typography,
  alpha,
} from "@mui/material";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faArrowLeft,
  faArrowRight,
  faArrowTrendDown,
  faArrowTrendUp,
  faCalendarDay,
  faCalendarDays,
  faCheckToSlot,
  faClock,
  faCommentDots,
  faFire,
  faFlagCheckered,
  faHourglassHalf,
  faLightbulb,
  faRankingStar,
  faScaleBalanced,
  faStopwatch,
  faTag,
  faTrophy,
} from "@fortawesome/free-solid-svg-icons";
import { Link, Navigate, useNavigate, useParams } from "react-router-dom";
import { Trans, useTranslation } from "react-i18next";
import { Fragment, useState } from "react";

import { useAuth } from "../hooks/AuthProvider";
import { useAppSettings } from "../hooks/AppSettingsProvider";
import { getQueryData, useGetPlayerYearlyRecap, useGetPlayerYearlyRecapFirstClears } from "../hooks/useApi";
import {
  BasicContainerBox,
  CustomIconButton,
  ErrorDisplay,
  HeadTitle,
  LoadingSpinner,
  ObjectName,
  SegmentedChip,
  ShareButton,
  StyledLink,
} from "../components/basic";
import {
  AnyImage,
  CampaignIcon,
  ChallengeInline,
  DifficultyChip,
  EmoteImage,
  ObjectiveIcon,
  PlayerSelect,
} from "../components/goldberries";
import { PlaceholderImage } from "../components/PlaceholderImage";
import { VotesBar } from "../components/VotesBar";
import {
  TagTooltipContent,
  getTagCategoryColor,
  getTagCategoryShadeColor,
  isImplicitTag,
  useTagLookup,
} from "../components/tags";
import { API_BASE_URL, APP_URL, getDifficultiesSorted, getNewDifficultyColors } from "../util/constants";
import {
  getCampaignName,
  getChallengeCampaign,
  getGamebananaEmbedUrl,
  getNavigatorLanguage,
  getPlayerNameColorStyle,
  secondsToDuration,
} from "../util/data_util";

const FIRST_YEAR = 2018;
const ACCENT_COLOR = "#ffbf00";
const CARD_BACKGROUND = "#2d2d2d";
const SECTION_FADE_DISTANCE = 200;
const INSET_BACKGROUND = "#202020";
const CARD_BORDER = "1px solid rgba(255,255,255,0.12)";
const BAR_COLOR = "rgba(255,255,255,0.3)";
const SECTION_COLORS = {
  tiers: "#38d9a9",
  hardest: "#ff6b6b",
  first_clears: "#ffbf00",
  activity: "#4dabf7",
  time: "#b197fc",
  tags: "#f783ac",
  campaigns: "#69db7c",
  objectives: "#ffa94d",
  standing: "#22b8cf",
  suggestions: "#e599f7",
  sync: "#adb5bd",
  years: "#ffd43b",
  team: "#91a7ff",
};
const VOTE_COLORS = { for: "#2e9e33", against: "#c0392b", indifferent: "#7c7c7c" };
const MIN_CAMPAIGN_CLEARS = 2;
const MIN_BUSIEST_DAY_CLEARS = 2;
const MIN_STREAK_DAYS = 2;
const MIN_RAREST_CLEARS = 2;
const MAX_TOP_PERCENT = 50;
const BOOM_TOP_PERCENT = 1;
const BOOM_FACTOR = 2;
const MIN_BOOM_DIFFERENCE = 10;
const MIN_LEANING_VOTES = 5;
const MIN_LEANING_SHARE = 0.6;
const LEANING_MARGIN = 0.1;
const MIN_YAPPER_COMMENTS = 5;
const YAPPER_AVERAGE_FACTOR = 1.5;
const YAPPER_LONGEST_FACTOR = 0.8;
const MIN_TAG_CLEARS = 3;
const MAX_TAG_VALUES = 3;
const MIN_TAG_COMPARE_CLEARS = 5;
const MIN_TAG_CHANGE = 0.1;
const MAX_TAG_CHANGES = 3;
const MIN_QUARTER_CLEARS = 3;
const MAX_SEASON_TAGS = 5;

//#region PageYearlyRecap
export function PageYearlyRecap() {
  const auth = useAuth();
  const { playerId, year } = useParams();

  const parsedPlayerId = /^\d+$/.test(playerId ?? "") ? parseInt(playerId) : null;
  const parsedYear = /^\d{4}$/.test(year ?? "") ? parseInt(year) : null;
  const isValidYear = parsedYear !== null && parsedYear >= FIRST_YEAR && parsedYear <= getCurrentYear();

  if (parsedPlayerId === null) {
    if (auth.hasPlayerClaimed) {
      return <Navigate to={getRecapPath(auth.user.player.id)} replace />;
    }
    return <YearlyRecapPlayerSelect />;
  }
  if (year !== undefined && !isValidYear) {
    return <Navigate to={getRecapPath(parsedPlayerId)} replace />;
  }

  return (
    <BasicContainerBox
      maxWidth="md"
      sx={{ backgroundColor: "#262626", p: 0, pt: 0, pb: 0, overflow: "hidden" }}
    >
      <YearlyRecap playerId={parsedPlayerId} year={isValidYear ? parsedYear : null} />
    </BasicContainerBox>
  );
}

function YearlyRecapPlayerSelect() {
  const { t } = useTranslation(undefined, { keyPrefix: "yearly_recap.select_player" });
  const auth = useAuth();
  const navigate = useNavigate();

  return (
    <BasicContainerBox maxWidth="sm">
      <HeadTitle title={t("title")} />
      <Typography variant="h4" gutterBottom>
        {t("title")}
      </Typography>
      <Typography variant="body1" color="text.secondary" sx={{ mb: 2 }}>
        {t("description")}
      </Typography>
      <PlayerSelect
        type="all"
        value={null}
        onChange={(event, player) => {
          if (player) navigate(getRecapPath(player.id));
        }}
      />
      {!auth.isLoggedIn && (
        <Typography variant="body2" color="text.secondary" sx={{ mt: 2 }}>
          <Trans t={t} i18nKey="login_hint" components={{ loginLink: <StyledLink to="/login/wrapped" /> }} />
        </Typography>
      )}
    </BasicContainerBox>
  );
}
//#endregion

//#region YearlyRecap
function YearlyRecap({ playerId, year }) {
  const { t } = useTranslation(undefined, { keyPrefix: "yearly_recap" });
  const query = useGetPlayerYearlyRecap(playerId, year);
  const data = getQueryData(query);

  const contentPadding = { p: { xs: 2, sm: 3 } };
  const hasPlayerData = data !== null && data.player.id === playerId;
  const isWaitingForDefaultYear = year === null && (!query.isSuccess || query.isPreviousData);

  if (!hasPlayerData || isWaitingForDefaultYear) {
    return (
      <Box sx={contentPadding}>
        {query.isError ? <ErrorDisplay error={query.error} /> : <LoadingSpinner />}
      </Box>
    );
  }
  if (year === null) {
    return <Navigate to={getRecapPath(playerId, data.year)} replace />;
  }

  const hasYearData = data.year === year;

  return (
    <>
      <HeadTitle title={t("title", { player: data.player.name, year: year })} />
      <RecapHeader player={data.player} year={year} years={data.years} />
      <Box sx={contentPadding}>
        {query.isError && <ErrorDisplay error={query.error} />}
        {!query.isError && !hasYearData && <LoadingSpinner />}
        {!query.isError && hasYearData && <RecapContent data={data} />}
      </Box>
    </>
  );
}

function RecapHeader({ player, year, years }) {
  const { t } = useTranslation(undefined, { keyPrefix: "yearly_recap.header" });
  const { settings } = useAppSettings();
  const navigate = useNavigate();

  const currentYear = getCurrentYear();
  const firstYear = Math.min(years.length > 0 ? years[0].year : year, year);
  const clearsByYear = {};
  years.forEach((entry) => (clearsByYear[entry.year] = entry.clears));
  const yearOptions = [];
  for (let option = currentYear; option >= firstYear; option--) {
    yearOptions.push(option);
  }

  const nameStyle = getPlayerNameColorStyle(player, settings);
  const goToYear = (newYear) => navigate(getRecapPath(player.id, newYear), { replace: true });

  return (
    <Box
      sx={{
        px: { xs: 2, sm: 3 },
        pt: { xs: 2, sm: 3 },
        pb: 2.5,
        background: `linear-gradient(120deg, rgba(255,191,0,0.2) 0%, rgba(255,191,0,0.04) 45%, rgba(255,191,0,0) 100%), #333333`,
        borderBottom: `2px solid ${ACCENT_COLOR}`,
      }}
    >
      <Stack
        direction={{ xs: "column", sm: "row" }}
        alignItems={{ xs: "flex-start", sm: "center" }}
        justifyContent="space-between"
        gap={2}
      >
        <Box sx={{ minWidth: 0, maxWidth: "100%" }}>
          <Typography
            variant="overline"
            sx={{
              display: "flex",
              alignItems: "center",
              gap: 0.75,
              color: ACCENT_COLOR,
              fontSize: "0.9rem",
              fontWeight: "bold",
              letterSpacing: "0.1em",
              lineHeight: 1.5,
              textTransform: "none",
            }}
          >
            <EmoteImage emote="golden-control.png" alt="golden control" height="1.5em" />
            {t("overline")}
          </Typography>
          <Typography
            variant="h3"
            sx={{
              fontSize: { xs: "2.25rem", sm: "3rem" },
              fontWeight: "bold",
              overflowWrap: "anywhere",
              lineHeight: 1.15,
            }}
          >
            <Trans
              t={t}
              i18nKey="title"
              values={{ name: player.name, year: year }}
              components={{
                player: (
                  <Box
                    component={Link}
                    to={`/player/${player.id}`}
                    sx={{
                      color: "inherit",
                      textDecoration: "none",
                      "&:hover": { textDecoration: "underline", textDecorationColor: "#ffffff" },
                      ...nameStyle,
                    }}
                  />
                ),
              }}
            />
          </Typography>
        </Box>
        <Stack direction="row" alignItems="stretch" gap={1} sx={{ flexShrink: 0 }}>
          <Tooltip title={t("previous_year")} arrow placement="top">
            <span style={{ display: "flex" }}>
              <CustomIconButton color="info" disabled={year <= firstYear} onClick={() => goToYear(year - 1)}>
                <FontAwesomeIcon icon={faArrowLeft} />
              </CustomIconButton>
            </span>
          </Tooltip>
          <TextField
            select
            size="small"
            label={t("year")}
            value={year}
            onChange={(event) => goToYear(event.target.value)}
            SelectProps={{ renderValue: (value) => value }}
            sx={{ minWidth: 100 }}
          >
            {yearOptions.map((option) => (
              <MenuItem key={option} value={option}>
                <Stack
                  direction="row"
                  justifyContent="space-between"
                  alignItems="center"
                  gap={3}
                  sx={{ width: "100%" }}
                >
                  <span>{option}</span>
                  <Typography component="span" variant="body2" color="text.secondary">
                    {formatNumber(clearsByYear[option] ?? 0)}
                  </Typography>
                </Stack>
              </MenuItem>
            ))}
          </TextField>
          <Tooltip title={t("next_year")} arrow placement="top">
            <span style={{ display: "flex" }}>
              <CustomIconButton
                color="info"
                disabled={year >= currentYear}
                onClick={() => goToYear(year + 1)}
              >
                <FontAwesomeIcon icon={faArrowRight} />
              </CustomIconButton>
            </span>
          </Tooltip>
          <ShareButton text={APP_URL + getRecapPath(player.id, year)} sx={{ whiteSpace: "nowrap" }} />
        </Stack>
      </Stack>
    </Box>
  );
}
//#endregion

//#region RecapContent
function RecapContent({ data }) {
  const { t } = useTranslation(undefined, { keyPrefix: "yearly_recap" });
  const { year, totals, player } = data;

  const isCurrentYear = year === getCurrentYear();
  const isFirstYear = totals.clears > 0 && totals.lifetime_before === 0;
  const hasClears = totals.clears > 0;

  return (
    <Stack direction="column" gap={{ xs: 2, sm: 2.5 }}>
      <RecapIntro player={player} year={year} isCurrentYear={isCurrentYear} isFirstYear={isFirstYear} />

      {!hasClears && (
        <Stack direction="column" alignItems="center" gap={1} sx={{ py: 3 }}>
          <EmoteImage emote="boomeline.gif" alt="boomeline" height="72px" />
          <Typography variant="h6" color="text.secondary" sx={{ textAlign: "center" }}>
            {t("empty", { year: year })}
          </Typography>
        </Stack>
      )}

      {hasClears && (
        <>
          <RecapTiles data={data} />
          <RecapTiers byDifficulty={data.by_difficulty} />
          <RecapHardest data={data} />
          <RecapFirstClears
            key={`${player.id}-${year}`}
            playerId={player.id}
            year={year}
            submissions={data.first_clears}
            total={totals.first_clears}
          />
          <RecapActivity data={data} isCurrentYear={isCurrentYear} />
          <RecapTime data={data} />
          <RecapTags data={data} />
          <RecapCampaigns campaigns={data.top_campaigns} />
          <RecapObjectives objectives={data.by_objective} fullClears={totals.full_clears} />
          <RecapStanding data={data} />
        </>
      )}

      <RecapSuggestions data={data} />
      <RecapSync sync={data.sync} />
      <RecapYears data={data} />
      <RecapTeam data={data} />
    </Stack>
  );
}

function RecapIntro({ year, isCurrentYear, isFirstYear }) {
  const { t } = useTranslation(undefined, { keyPrefix: "yearly_recap.intro" });

  return (
    <Stack direction="row" alignItems="center" justifyContent="space-between" gap={2}>
      <Box sx={{ minWidth: 0 }}>
        <Typography variant="h6" sx={{ fontWeight: "normal", lineHeight: 1.5 }}>
          {t("text")}
        </Typography>
        {(isCurrentYear || isFirstYear) && (
          <Stack direction="row" alignItems="center" gap={1} flexWrap="wrap" sx={{ mt: 0.75 }}>
            {isFirstYear && (
              <Box
                sx={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 0.75,
                  pl: 1,
                  pr: 1.5,
                  py: 0.25,
                  borderRadius: 5,
                  backgroundColor: ACCENT_COLOR,
                  color: "#000000",
                  fontWeight: "bold",
                  fontSize: "0.875rem",
                  lineHeight: 1.5,
                  whiteSpace: "nowrap",
                }}
              >
                <EmoteImage emote="gladeline.png" alt="gladeline" height="22px" />
                {t("first_year")}
              </Box>
            )}
            {isCurrentYear && (
              <Typography variant="body2" color="text.secondary">
                {t("in_progress", { year: year })}
              </Typography>
            )}
          </Stack>
        )}
      </Box>
      <EmoteImage emote="catpog-christmas.png" alt="catpog" height="80px" style={{ flexShrink: 0 }} />
    </Stack>
  );
}
//#endregion

//#region Tiles
function RecapTiles({ data }) {
  const { t } = useTranslation(undefined, { keyPrefix: "yearly_recap.tiles" });
  const { settings } = useAppSettings();
  const { year, totals, years, hardest, hardest_before, longest_streak } = data;

  const previousYear = years.find((entry) => entry.year === year - 1);
  let comparison = null;
  let isBoom = false;
  if (previousYear !== undefined) {
    const difference = totals.clears - previousYear.clears;
    if (difference > 0) {
      comparison = (
        <>
          {t("clears_more", { difference: formatNumber(difference), year: year - 1 })} <TrendEmoji isUp />
        </>
      );
    } else if (difference < 0) {
      comparison = (
        <>
          {t("clears_fewer", { difference: formatNumber(-difference), year: year - 1 })} <TrendEmoji />
        </>
      );
    } else {
      comparison = t("clears_same", { year: year - 1 });
    }
    isBoom = isBigChange(totals.clears, previousYear.clears);
  }

  const hardestDifficulty = hardest.length > 0 ? hardest[0].challenge.difficulty : null;
  const isNewBest = isNewHardestTier(hardestDifficulty, hardest_before);
  const hasStreak = longest_streak !== null && longest_streak.days >= MIN_STREAK_DAYS;

  const tiles = [
    {
      key: "clears",
      label: t("clears", { count: totals.clears }),
      value: formatNumber(totals.clears),
      sub: comparison,
      accent: true,
      emote: isBoom ? "boomeline.gif" : null,
    },
    {
      key: "campaigns",
      label: t("campaigns", { count: totals.campaigns }),
      value: formatNumber(totals.campaigns),
      sub: t("maps", { count: totals.maps, formatted: formatNumber(totals.maps) }),
    },
  ];
  if (hardestDifficulty !== null) {
    tiles.push({
      key: "hardest",
      label: t("hardest"),
      value: (
        <span style={{ color: getNewDifficultyColors(settings, hardestDifficulty.id).color }}>
          {hardestDifficulty.name}
        </span>
      ),
      sub: isNewBest ? t("new_best") : null,
      emote: isNewBest ? "determineline.png" : null,
    });
  }
  if (totals.first_clears > 0) {
    tiles.push({
      key: "first_clears",
      label: t("first_clears", { count: totals.first_clears }),
      value: formatNumber(totals.first_clears),
      sub: t("first_clears_sub"),
    });
  }
  if (totals.time_taken_count > 0) {
    tiles.push({
      key: "time",
      label: t("time"),
      value: <DurationText seconds={totals.time_taken} />,
      sub: t("time_sub", {
        count: totals.time_taken_count,
        formatted: formatNumber(totals.time_taken_count),
      }),
    });
  }
  tiles.push({
    key: "active_days",
    label: t("active_days", { count: totals.active_days }),
    value: formatNumber(totals.active_days),
    sub: hasStreak ? t("streak", { count: longest_streak.days }) : null,
  });

  return (
    <Grid container spacing={{ xs: 1.5, sm: 2 }}>
      {tiles.map(({ key, ...tile }, index) => (
        <Grid item key={key} {...getTileWidths(index, tiles.length)}>
          <StatTile {...tile} />
        </Grid>
      ))}
    </Grid>
  );
}

function StatTile({ label, value, sub, accent = false, emote = null }) {
  return (
    <Box
      sx={{
        position: "relative",
        height: "100%",
        p: { xs: 1.5, sm: 2 },
        backgroundColor: CARD_BACKGROUND,
        border: CARD_BORDER,
        borderRadius: 2,
        borderTop: accent ? `3px solid ${ACCENT_COLOR}` : CARD_BORDER,
      }}
    >
      {emote && (
        <Box sx={{ position: "absolute", top: { xs: 6, sm: 10 }, right: { xs: 6, sm: 10 }, display: "flex" }}>
          <EmoteImage emote={emote} height="44px" />
        </Box>
      )}
      <Typography
        sx={{
          fontSize: { xs: "1.6rem", sm: "2.1rem" },
          fontWeight: "bold",
          lineHeight: 1.15,
          color: accent ? ACCENT_COLOR : "text.primary",
          fontVariantNumeric: "tabular-nums",
          overflowWrap: "anywhere",
        }}
      >
        {value}
      </Typography>
      <Typography variant="subtitle2" sx={{ mt: 0.5, textTransform: "uppercase", letterSpacing: "0.06em" }}>
        {label}
      </Typography>
      {sub && (
        <Typography variant="caption" color="text.secondary" sx={{ display: "block", lineHeight: 1.3 }}>
          {sub}
        </Typography>
      )}
    </Box>
  );
}

function DurationText({ seconds }) {
  const { t } = useTranslation(undefined, { keyPrefix: "yearly_recap.duration" });
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  if (hours > 0) {
    return t("hours_minutes", { hours: formatNumber(hours), minutes: minutes });
  }
  if (minutes > 0) {
    return t("minutes", { minutes: minutes });
  }
  return t("seconds", { seconds: seconds });
}
//#endregion

//#region Tiers
function RecapTiers({ byDifficulty }) {
  const { t } = useTranslation(undefined, { keyPrefix: "yearly_recap.tiers" });
  const { settings } = useAppSettings();

  const rows = getDifficultiesSorted()
    .map((difficulty) => ({ difficulty: difficulty, count: byDifficulty[difficulty.id] ?? 0 }))
    .filter((row) => row.count > 0);
  const max = Math.max(...rows.map((row) => row.count));

  return (
    <RecapSection title={t("title")} color={SECTION_COLORS.tiers}>
      <Stack direction="column" gap={0.75}>
        {rows.map((row) => (
          <BarRow
            key={row.difficulty.id}
            label={<DifficultyChip difficulty={row.difficulty} sx={{ width: "100%" }} />}
            labelWidth={{ xs: 104, sm: 120 }}
            value={row.count}
            max={max}
            color={getNewDifficultyColors(settings, row.difficulty.id).color}
          />
        ))}
      </Stack>
    </RecapSection>
  );
}
//#endregion

//#region Hardest
function RecapHardest({ data }) {
  const { t } = useTranslation(undefined, { keyPrefix: "yearly_recap.hardest" });
  const { year, hardest, hardest_before } = data;

  if (hardest.length === 0) return null;

  const isNewBest = isNewHardestTier(hardest[0].challenge.difficulty, hardest_before);

  return (
    <RecapSection title={t("title")} color={SECTION_COLORS.hardest}>
      {isNewBest && (
        <Stack
          direction="row"
          alignItems="center"
          gap={1}
          flexWrap="wrap"
          sx={{
            mb: 2,
            px: 1.5,
            py: 1,
            borderRadius: 2,
            border: `1px solid ${ACCENT_COLOR}`,
            backgroundColor: "rgba(255,191,0,0.08)",
          }}
        >
          <FontAwesomeIcon icon={faTrophy} color={ACCENT_COLOR} />
          <Typography variant="body1" sx={{ fontWeight: "bold" }}>
            {t("new_best")}
          </Typography>
          <Stack direction="row" alignItems="center" gap={1}>
            <DifficultyChip difficulty={hardest_before} />
            <FontAwesomeIcon icon={faArrowRight} />
            <DifficultyChip difficulty={hardest[0].challenge.difficulty} />
          </Stack>
        </Stack>
      )}
      <Grid container spacing={2}>
        {hardest.map((submission, index) => (
          <Grid item key={submission.id} xs={12} sm={index === 0 ? 12 : 6}>
            <HighlightCard submission={submission} label={"#" + (index + 1)} large={index === 0}>
              {index === 0 && (
                <>
                  {t("hardest_of_year", { year: year })} <TextEmote emote="determineline.png" />
                </>
              )}
            </HighlightCard>
          </Grid>
        ))}
      </Grid>
    </RecapSection>
  );
}
//#endregion

//#region First Clears
function RecapFirstClears({ playerId, year, submissions, total }) {
  const { t } = useTranslation(undefined, { keyPrefix: "yearly_recap.first_clears" });
  const [isExpanded, setIsExpanded] = useState(false);
  const query = useGetPlayerYearlyRecapFirstClears(playerId, year, isExpanded);

  if (total === 0) return null;

  const remaining = total - submissions.length;
  const allSubmissions = isExpanded && query.isSuccess ? getQueryData(query) : null;
  const shownSubmissions = allSubmissions ?? submissions;

  return (
    <RecapSection title={t("title")} color={SECTION_COLORS.first_clears}>
      <Typography variant="body1" sx={{ mb: 1.5 }}>
        {t("description", { count: total, formatted: formatNumber(total) })}{" "}
        <TextEmote emote="gladeline.png" />
      </Typography>
      <Stack direction="column" gap={1}>
        {shownSubmissions.map((submission) => (
          <SubmissionRow key={submission.id} submission={submission} />
        ))}
      </Stack>
      {remaining > 0 && (
        <Stack direction="row" alignItems="center" gap={1} sx={{ mt: 1 }}>
          <Typography
            component="button"
            type="button"
            variant="body2"
            onClick={() => setIsExpanded(!isExpanded)}
            sx={{
              p: 0,
              border: "none",
              background: "none",
              cursor: "pointer",
              color: "text.secondary",
              textDecoration: "underline dotted",
              textUnderlineOffset: "3px",
              "&:hover, &:focus-visible": { color: "text.primary", textDecorationStyle: "solid" },
            }}
          >
            {allSubmissions === null
              ? t("more", { count: remaining, formatted: formatNumber(remaining) })
              : t("less")}
          </Typography>
          {isExpanded && query.isLoading && <CircularProgress size={14} />}
        </Stack>
      )}
    </RecapSection>
  );
}
//#endregion

//#region Activity
function RecapActivity({ data, isCurrentYear }) {
  const { t } = useTranslation(undefined, { keyPrefix: "yearly_recap.activity" });
  const { by_month, busiest_day, longest_streak, first_of_year, last_of_year, totals } = data;

  const busiestMonthClears = Math.max(...by_month);
  const busiestMonth = by_month.indexOf(busiestMonthClears);
  const showBusiestDay = busiest_day !== null && busiest_day.count >= MIN_BUSIEST_DAY_CLEARS;
  const showStreak = longest_streak !== null && longest_streak.days >= MIN_STREAK_DAYS;
  const showLast = last_of_year !== null && last_of_year.id !== first_of_year.id;

  return (
    <RecapSection title={t("title")} color={SECTION_COLORS.activity}>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 0.5 }}>
        {t("subtitle")}
      </Typography>
      <ColumnChart
        color={SECTION_COLORS.activity}
        items={by_month.map((count, month) => ({
          key: month,
          label: getMonthName(month, "short"),
          value: count,
          highlight: month === busiestMonth,
        }))}
      />
      <FactList sx={{ mt: 2 }}>
        <Fact icon={faCalendarDays} label={t("busiest_month")}>
          {t("clears_in", {
            count: busiestMonthClears,
            formatted: formatNumber(busiestMonthClears),
            when: getMonthName(busiestMonth, "long"),
          })}
        </Fact>
        {showBusiestDay && (
          <Fact icon={faCalendarDay} label={t("busiest_day")}>
            {t("clears_in", {
              count: busiest_day.count,
              formatted: formatNumber(busiest_day.count),
              when: formatDate(busiest_day.date),
            })}
          </Fact>
        )}
        {showStreak && (
          <Fact icon={faFire} label={t("longest_streak")}>
            {t("streak", {
              count: longest_streak.days,
              start: formatDate(longest_streak.start),
              end: formatDate(longest_streak.end),
            })}
          </Fact>
        )}
        <Fact icon={faFlagCheckered} label={t(totals.clears === 1 ? "only_clear" : "first_clear")}>
          <SubmissionRow submission={first_of_year} />
        </Fact>
        {showLast && (
          <Fact icon={faFlagCheckered} label={t(isCurrentYear ? "latest_clear" : "last_clear")}>
            <SubmissionRow submission={last_of_year} />
          </Fact>
        )}
      </FactList>
    </RecapSection>
  );
}
//#endregion

//#region Time
function RecapTime({ data }) {
  const { t } = useTranslation(undefined, { keyPrefix: "yearly_recap.time" });
  const { totals, longest } = data;

  if (totals.time_taken_count === 0 || longest === null) return null;

  const average = Math.round(totals.time_taken / totals.time_taken_count);

  return (
    <RecapSection title={t("title")} color={SECTION_COLORS.time}>
      <Grid container spacing={2}>
        <Grid item xs={12} sm={6}>
          <HighlightCard submission={longest} label={t("longest")} />
        </Grid>
        <Grid item xs={12} sm={6}>
          <FactList>
            <Fact icon={faClock} label={t("total")}>
              <DurationText seconds={totals.time_taken} />
            </Fact>
            <Fact icon={faStopwatch} label={t("average")}>
              <DurationText seconds={average} />
            </Fact>
            <Fact icon={faHourglassHalf} label={t("longest")}>
              <DurationText seconds={longest.time_taken} />
            </Fact>
          </FactList>
        </Grid>
      </Grid>
      <SectionNote>
        {t("subtitle", {
          count: totals.time_taken_count,
          formatted: formatNumber(totals.time_taken_count),
          total: formatNumber(totals.clears),
        })}
      </SectionNote>
    </RecapSection>
  );
}
//#endregion

//#region Tags
function RecapTags({ data }) {
  const { t } = useTranslation(undefined, { keyPrefix: "yearly_recap.tags" });
  const { lookup } = useTagLookup();
  const { year, totals, tags } = data;

  if (lookup === null) return null;

  const tagStats = buildTagStats(tags.tags, lookup);
  if (tagStats.length === 0) return null;

  const changes = getTagChanges(tagStats);
  const seasons = getTagSeasons(tagStats);
  const hasChanges = changes.more.length > 0 || changes.less.length > 0;

  return (
    <RecapSection title={t("title")} color={SECTION_COLORS.tags}>
      <Typography variant="body1" sx={{ mb: 1.5 }}>
        {t("intro")} <TextEmote emote="gladeline.png" />
      </Typography>
      <FactList>
        {tagStats.map((stat) => (
          <Fact
            key={stat.tag.id}
            icon={faTag}
            iconColor={getTagCategoryColor(stat.category)}
            label={stat.tag.name}
          >
            <Stack direction="row" gap={0.75} flexWrap="wrap">
              {stat.values
                .filter((entry) => entry.weight > 0)
                .slice(0, MAX_TAG_VALUES)
                .map((entry) => (
                  <TagShareChip
                    key={entry.value.id}
                    stat={stat}
                    entry={entry}
                    label={formatPercent(entry.share)}
                  />
                ))}
            </Stack>
          </Fact>
        ))}
      </FactList>

      {hasChanges && (
        <>
          <SubHeading description={t("changes_description", { year: year })}>{t("changes_title")}</SubHeading>
          <FactList>
            {changes.more.length > 0 && (
              <Fact icon={faArrowTrendUp} iconColor="#69db7c" label={t("more")}>
                <TagChangeChips changes={changes.more} />
              </Fact>
            )}
            {changes.less.length > 0 && (
              <Fact icon={faArrowTrendDown} iconColor="#ff8787" label={t("less")}>
                <TagChangeChips changes={changes.less} />
              </Fact>
            )}
          </FactList>
        </>
      )}

      {seasons.length > 0 && (
        <>
          <SubHeading description={t("seasons_description")}>{t("seasons_title")}</SubHeading>
          <TagSeasons seasons={seasons} />
        </>
      )}

      <SectionNote>
        {t("subtitle", {
          count: tags.clears,
          formatted: formatNumber(tags.clears),
          total: formatNumber(totals.clears),
        })}
      </SectionNote>
    </RecapSection>
  );
}

function TagShareChip({ stat, entry, label, showTag = false }) {
  const color = getTagCategoryColor(stat.category);
  const shade = getTagCategoryShadeColor(stat.category);

  return (
    <Tooltip
      title={<TagTooltipContent tag={stat.tag} value={entry.value} category={stat.category} />}
      arrow
      placement="top"
    >
      <SegmentedChip
        segments={[
          showTag && {
            key: "tag",
            label: stat.tag.short ?? stat.tag.name,
            color: color,
            sx: { fontWeight: 500 },
          },
          { key: "value", label: entry.value.name, color: showTag ? shade : color },
          { key: "share", label: label, color: shade, sx: { fontWeight: "bold" } },
        ]}
      />
    </Tooltip>
  );
}

function TagChangeChips({ changes }) {
  return (
    <Stack direction="row" gap={0.75} flexWrap="wrap">
      {changes.map(({ stat, entry }) => (
        <TagShareChip
          key={entry.value.id}
          stat={stat}
          entry={entry}
          label={formatPercent(entry.previousShare) + " → " + formatPercent(entry.share)}
          showTag
        />
      ))}
    </Stack>
  );
}

function TagSeasons({ seasons }) {
  const quarterCount = seasons[0].quarters.length;
  const monthsPerQuarter = 12 / quarterCount;
  const quarterLabels = seasons[0].quarters.map(
    (_, quarter) =>
      getMonthName(quarter * monthsPerQuarter, "short") +
      " - " +
      getMonthName((quarter + 1) * monthsPerQuarter - 1, "short"),
  );

  return (
    <Box
      sx={{
        display: "grid",
        gridTemplateColumns: {
          xs: `repeat(${quarterCount}, minmax(0, 1fr))`,
          sm: `auto repeat(${quarterCount}, minmax(0, 1fr))`,
        },
        columnGap: 1,
        rowGap: 0.75,
        alignItems: "center",
      }}
    >
      <Box sx={{ display: { xs: "none", sm: "block" } }} />
      {quarterLabels.map((label) => (
        <Typography key={label} variant="caption" color="text.secondary" sx={{ textAlign: "center" }}>
          {label}
        </Typography>
      ))}
      {seasons.map(({ stat, quarters }) => (
        <Fragment key={stat.tag.id}>
          <Typography
            variant="body2"
            color="text.secondary"
            sx={{ gridColumn: { xs: "1 / -1", sm: "auto" }, fontWeight: "bold", mt: { xs: 0.5, sm: 0 } }}
          >
            {stat.tag.name}
          </Typography>
          {quarters.map((favorite, quarter) => (
            <TagSeasonCell key={quarter} stat={stat} favorite={favorite} />
          ))}
        </Fragment>
      ))}
    </Box>
  );
}

function TagSeasonCell({ stat, favorite }) {
  if (favorite === null) {
    return (
      <Typography variant="body2" color="text.disabled" sx={{ textAlign: "center" }}>
        -
      </Typography>
    );
  }

  const color = getTagCategoryColor(stat.category);
  return (
    <Tooltip
      title={<TagTooltipContent tag={stat.tag} value={favorite.value} category={stat.category} />}
      arrow
      placement="top"
    >
      <Box
        sx={{
          px: 0.5,
          py: 0.5,
          borderRadius: 1,
          border: `1px solid ${alpha(color, 0.6)}`,
          backgroundColor: alpha(color, 0.18),
          fontSize: "0.8125rem",
          lineHeight: 1.25,
          textAlign: "center",
          overflowWrap: "anywhere",
        }}
      >
        {favorite.value.name}
        <Typography
          component="span"
          variant="caption"
          color="text.secondary"
          sx={{ display: "block", lineHeight: 1.2 }}
        >
          {formatPercent(favorite.share)}
        </Typography>
      </Box>
    </Tooltip>
  );
}
//#endregion

//#region Campaigns
function RecapCampaigns({ campaigns }) {
  const { t } = useTranslation(undefined, { keyPrefix: "yearly_recap.campaigns" });
  const { t: t_g } = useTranslation(undefined, { keyPrefix: "general" });

  if (campaigns.length === 0 || campaigns[0].clears < MIN_CAMPAIGN_CLEARS) return null;

  const max = campaigns[0].clears;

  return (
    <RecapSection title={t("title")} color={SECTION_COLORS.campaigns}>
      <Stack direction="column" gap={1.25}>
        {campaigns.map(({ campaign, clears }) => (
          <Box key={campaign.id}>
            <Stack direction="row" alignItems="center" gap={1} sx={{ mb: 0.25 }}>
              <CampaignIcon campaign={campaign} height="1.2em" />
              <StyledLink to={`/campaign/${campaign.id}`} style={{ overflowWrap: "anywhere" }}>
                <ObjectName>{getCampaignName(campaign, t_g, true)}</ObjectName>
              </StyledLink>
            </Stack>
            <BarRow value={clears} max={max} color={SECTION_COLORS.campaigns} />
          </Box>
        ))}
      </Stack>
    </RecapSection>
  );
}
//#endregion

//#region Objectives
function RecapObjectives({ objectives, fullClears }) {
  const { t } = useTranslation(undefined, { keyPrefix: "yearly_recap.objectives" });

  return (
    <RecapSection title={t("title")} color={SECTION_COLORS.objectives}>
      <Stack direction="row" gap={1} flexWrap="wrap">
        {objectives.map(({ objective, clears }) => (
          <CountChip
            key={objective.id}
            icon={<ObjectiveIcon objective={objective} height="1.2em" />}
            label={objective.name}
            count={clears}
          />
        ))}
      </Stack>
      {fullClears > 0 && (
        <Typography variant="body2" color="text.secondary" sx={{ mt: 1.5 }}>
          {t("full_clears", { count: fullClears, formatted: formatNumber(fullClears) })}{" "}
          <AnyImage
            path="/icons/fullclear.png"
            alt="Full Clear"
            height="1.3em"
            className="outlined"
            style={{ verticalAlign: "middle", marginTop: "-0.2em" }}
          />
        </Typography>
      )}
    </RecapSection>
  );
}

function CountChip({ icon, label, count }) {
  return (
    <Stack
      direction="row"
      alignItems="center"
      gap={1}
      sx={{
        pl: 1.25,
        pr: 0.5,
        py: 0.5,
        backgroundColor: INSET_BACKGROUND,
        border: CARD_BORDER,
        borderRadius: 5,
      }}
    >
      {icon}
      <Typography variant="body2">{label}</Typography>
      <Box
        sx={{
          px: 1,
          borderRadius: 5,
          backgroundColor: "rgba(255,255,255,0.12)",
          fontWeight: "bold",
          fontSize: "0.875rem",
          fontVariantNumeric: "tabular-nums",
        }}
      >
        {formatNumber(count)}
      </Box>
    </Stack>
  );
}
//#endregion

//#region Standing
function RecapStanding({ data }) {
  const { t } = useTranslation(undefined, { keyPrefix: "yearly_recap.standing" });
  const { year, rank, rarest, totals } = data;

  if (rank === null || rarest === null) return null;

  const topPercent = Math.max(1, Math.ceil((rank.rank / rank.players) * 100));
  const showRarest = totals.clears >= MIN_RAREST_CLEARS;

  return (
    <RecapSection title={t("title")} color={SECTION_COLORS.standing}>
      <Grid container spacing={2}>
        {showRarest && (
          <Grid item xs={12} sm={6}>
            <HighlightCard submission={rarest.submission} label={t("rarest")}>
              {rarest.player_count === 1
                ? t("rarest_only")
                : t("rarest_count", {
                    count: rarest.player_count,
                    formatted: formatNumber(rarest.player_count),
                  })}
            </HighlightCard>
          </Grid>
        )}
        <Grid item xs={12} sm={showRarest ? 6 : 12}>
          <FactList>
            <Fact icon={faRankingStar} label={t("rank")}>
              <Stack direction="row" alignItems="center" gap={1} flexWrap="wrap">
                <span>
                  {t("rank_value", {
                    rank: formatNumber(rank.rank),
                    players: formatNumber(rank.players),
                  })}
                </span>
                {topPercent <= MAX_TOP_PERCENT && (
                  <Chip
                    label={t("top_percent", { percent: topPercent })}
                    size="small"
                    sx={{ backgroundColor: ACCENT_COLOR, color: "#000000", fontWeight: "bold" }}
                  />
                )}
                {topPercent <= BOOM_TOP_PERCENT && (
                  <EmoteImage emote="boomeline.gif" alt="boomeline" height="32px" />
                )}
              </Stack>
              <Typography variant="caption" color="text.secondary" sx={{ display: "block" }}>
                {t("rank_explanation", { year: year })}
              </Typography>
            </Fact>
          </FactList>
        </Grid>
      </Grid>
    </RecapSection>
  );
}
//#endregion

//#region Suggestions
function RecapSuggestions({ data }) {
  const { t } = useTranslation(undefined, { keyPrefix: "yearly_recap.suggestions" });
  const { suggestions } = data;
  const { votes, community } = suggestions;

  const totalVotes = votes.for + votes.against + votes.indifferent;
  if (suggestions.created === 0 && totalVotes === 0) return null;

  const undecided = suggestions.created - suggestions.accepted - suggestions.rejected;
  const leaning = getVoteLeaning(votes);
  const isYapper = isYapperComments(votes, community);

  return (
    <RecapSection title={t("title")} color={SECTION_COLORS.suggestions}>
      {totalVotes > 0 && (
        <Box sx={{ mb: 2 }}>
          <Typography variant="body1" sx={{ mb: 0.75 }}>
            {t("voting")}
          </Typography>
          <VotesBar
            size="large"
            votesFor={votes.for}
            votesAgainst={votes.against}
            votesIndifferent={votes.indifferent}
          />
          {leaning !== null && (
            <Box sx={{ mt: 1 }}>
              <VoteLeaning leaning={leaning} />
            </Box>
          )}
        </Box>
      )}
      <FactList>
        {totalVotes > 0 && (
          <Fact icon={faCheckToSlot} label={t("voted_label")}>
            {t("voted", { count: totalVotes, formatted: formatNumber(totalVotes) })}
          </Fact>
        )}
        {votes.comments > 0 && (
          <Fact icon={faCommentDots} label={t("comments_label")}>
            {t("comments", {
              count: totalVotes,
              comments: formatNumber(votes.comments),
              formatted: formatNumber(totalVotes),
            })}
            <Typography variant="body2" color="text.secondary">
              {t("comment_average", {
                length: formatNumber(Math.round(votes.comment_average)),
                community: formatNumber(Math.round(community.comment_average)),
              })}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {t("comment_longest", {
                length: formatNumber(votes.comment_longest),
                community: formatNumber(community.comment_longest),
              })}
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
              {isYapper ? t("yapper") : t("no_yapper")}{" "}
              <TextEmote emote={isYapper ? "catting.gif" : "catstare.png"} />
            </Typography>
          </Fact>
        )}
        {votes.decided > 0 && (
          <Fact icon={faScaleBalanced} label={t("outcome_label")}>
            {t("outcome", {
              count: votes.decided,
              matching: formatNumber(votes.with_outcome),
              formatted: formatNumber(votes.decided),
            })}
          </Fact>
        )}
        {suggestions.created > 0 && (
          <Fact icon={faLightbulb} label={t("created_label")}>
            {t("created", { count: suggestions.created, formatted: formatNumber(suggestions.created) })}{" "}
            {t("created_states", {
              accepted: formatNumber(suggestions.accepted),
              rejected: formatNumber(suggestions.rejected),
              undecided: formatNumber(undecided),
            })}
          </Fact>
        )}
      </FactList>
      <SectionNote>{t("note")}</SectionNote>
    </RecapSection>
  );
}

function VoteLeaning({ leaning }) {
  const { t } = useTranslation(undefined, { keyPrefix: "yearly_recap.suggestions.leaning" });
  const labels = {
    for: (
      <>
        <EmoteImage emote="yay.png" alt="yay" height="1.5rem" />
        {t("for")}
      </>
    ),
    against: t("against"),
    indifferent: t("indifferent"),
  };

  if (leaning.isOpposed) {
    return (
      <Typography variant="body2">
        {t("opposed")} <TextEmote emote="frank.png" />
      </Typography>
    );
  }
  if (leaning.votes.length === 0) {
    return (
      <Typography variant="body2" color="text.secondary">
        {t("none")}
      </Typography>
    );
  }

  return (
    <Stack direction="row" alignItems="center" gap={0.75} flexWrap="wrap">
      {!leaning.isClear && (
        <Typography variant="body2" sx={{ fontWeight: "bold" }}>
          {t("leaning")}
        </Typography>
      )}
      {leaning.votes.map((vote, index) => (
        <Fragment key={vote}>
          {index > 0 && <Typography variant="body2">/</Typography>}
          <VoteLabel color={VOTE_COLORS[vote]} isEmoji={vote === "indifferent"}>
            {labels[vote]}
          </VoteLabel>
        </Fragment>
      ))}
    </Stack>
  );
}

function VoteLabel({ color, isEmoji = false, children }) {
  return (
    <Box
      sx={{
        px: isEmoji ? 1 : 1.5,
        borderRadius: 5,
        backgroundColor: color,
        color: "#ffffff",
        fontWeight: "bold",
        fontSize: isEmoji ? "1.3rem" : "1rem",
        lineHeight: "1.75rem",
        whiteSpace: "nowrap",
        display: "flex",
        alignItems: "center",
      }}
    >
      {children}
    </Box>
  );
}
//#endregion

//#region Sync
function RecapSync({ sync }) {
  const { t } = useTranslation(undefined, { keyPrefix: "yearly_recap.sync" });

  if (sync === null) return null;

  return (
    <RecapSection title={t("title")} color={SECTION_COLORS.sync}>
      <Typography variant="body1" sx={{ lineHeight: 1.6 }}>
        {t("text", { max: formatNumber(sync.max_updates) })}
        {"\u00A0"}
        <TextEmote emote="pensiveLoaf.png" />
      </Typography>
    </RecapSection>
  );
}
//#endregion

//#region Years
function RecapYears({ data }) {
  const { t } = useTranslation(undefined, { keyPrefix: "yearly_recap.years" });
  const navigate = useNavigate();
  const { year, totals, years, player } = data;

  if (years.length <= 1) return null;

  const previousYear = years.find((entry) => entry.year === year - 1);
  const difference = previousYear === undefined ? 0 : totals.clears - previousYear.clears;

  return (
    <RecapSection title={t("title")} color={SECTION_COLORS.years}>
      <ColumnChart
        color={SECTION_COLORS.years}
        items={years.map((entry) => ({
          key: entry.year,
          label: entry.year,
          value: entry.clears,
          highlight: entry.year === year,
          onClick: () => navigate(getRecapPath(player.id, entry.year), { replace: true }),
        }))}
      />
      {totals.clears > 0 && totals.lifetime_before > 0 && (
        <Typography variant="body2" color="text.secondary" sx={{ mt: 1.5 }}>
          {t("lifetime", {
            before: formatNumber(totals.lifetime_before),
            after: formatNumber(totals.lifetime_after),
            year: year,
          })}
          {difference !== 0 && (
            <>
              {" "}
              <TrendEmoji isUp={difference > 0} />
            </>
          )}
        </Typography>
      )}
    </RecapSection>
  );
}
//#endregion

//#region Team
function RecapTeam({ data }) {
  const { t } = useTranslation(undefined, { keyPrefix: "yearly_recap.team" });
  const { year, totals } = data;

  const hasActivity = totals.verified_submissions > 0;
  if (!hasActivity && !data.is_team_member) return null;

  return (
    <RecapSection title={t("title")} color={SECTION_COLORS.team}>
      {hasActivity && (
        <Typography variant="body1">
          {t("verified", {
            count: totals.verified_submissions,
            formatted: formatNumber(totals.verified_submissions),
            year: year,
          })}{" "}
          🐐
        </Typography>
      )}
      {!hasActivity && (
        <Typography variant="body1">
          {t("no_activity")} <TextEmote emote="peaceline.png" />
        </Typography>
      )}
    </RecapSection>
  );
}
//#endregion

//#region Shared Components
function RecapSection({ title, color, children }) {
  return (
    <Box
      component="section"
      sx={{
        borderRadius: 2,
        overflow: "hidden",
      }}
    >
      <Box sx={{ px: { xs: 1.5, sm: 2 }, py: 1.25, backgroundColor: alpha(color, 0.18) }}>
        <Typography
          variant="h5"
          sx={{ fontWeight: "bold", fontSize: { xs: "1.25rem", sm: "1.4rem" }, lineHeight: 1.3 }}
        >
          {title}
        </Typography>
      </Box>
      <Box
        sx={{
          p: { xs: 1.5, sm: 2 },
          background: `linear-gradient(to bottom, ${alpha(color, 0.12)} 0px, ${alpha(color, 0.04)} min(45%, ${SECTION_FADE_DISTANCE * 0.45}px), ${alpha(color, 0)} min(100%, ${SECTION_FADE_DISTANCE}px))`,
        }}
      >
        {children}
      </Box>
    </Box>
  );
}

function SectionNote({ children }) {
  return (
    <Typography variant="caption" color="text.secondary" sx={{ display: "block", mt: 1.5 }}>
      {children}
    </Typography>
  );
}

function TrendEmoji({ isUp = false }) {
  return (
    <Box component="span" sx={{ color: "text.primary" }}>
      {isUp ? "📈" : "📉"}
    </Box>
  );
}

function TextEmote({ emote }) {
  return (
    <EmoteImage
      emote={emote}
      alt={emote.split(".")[0]}
      height="1.75em"
      style={{ verticalAlign: "middle", marginTop: "-0.35em" }}
    />
  );
}

function SubHeading({ children, description = null }) {
  return (
    <Box sx={{ mt: 2.5, mb: 1, pt: 2, borderTop: "1px solid rgba(255,255,255,0.12)" }}>
      <Typography variant="subtitle1" sx={{ fontWeight: "bold", lineHeight: 1.3 }}>
        {children}
      </Typography>
      {description && (
        <Typography variant="body2" color="text.secondary">
          {description}
        </Typography>
      )}
    </Box>
  );
}

function HighlightCard({ submission, label, large = false, children }) {
  const challenge = submission.challenge;
  const map = challenge.map ?? null;
  const campaign = getChallengeCampaign(challenge);
  const hasTimeTaken = submission.time_taken !== null && submission.time_taken > 0;

  const bannerSrc = map
    ? API_BASE_URL + "/img/map/" + map.id + "&scale=2"
    : (getGamebananaEmbedUrl(campaign.url, "large") ??
      API_BASE_URL + "/embed/img/campaign_image.php?id=" + campaign.id);

  return (
    <Box
      sx={{
        height: "100%",
        border: CARD_BORDER,
        borderRadius: 2,
        overflow: "hidden",
        backgroundColor: INSET_BACKGROUND,
      }}
    >
      <Box sx={{ position: "relative", width: "100%", overflow: "hidden" }}>
        <Link to={`/submission/${submission.id}`} style={{ display: "block" }}>
          <Box sx={{ width: "100%", aspectRatio: large ? { xs: "3 / 1", sm: "5 / 1" } : "4 / 1" }}>
            <PlaceholderImage
              src={bannerSrc}
              alt={campaign.name}
              loading="lazy"
              style={{ width: "100%", height: "100%", display: "block" }}
            />
            <Box
              sx={{
                position: "absolute",
                bottom: 0,
                left: 0,
                right: 0,
                height: "60%",
                background: `linear-gradient(to bottom, transparent 0%, ${INSET_BACKGROUND} 100%)`,
                pointerEvents: "none",
              }}
            />
          </Box>
        </Link>
        <Stack
          direction="row"
          alignItems="center"
          gap={0.5}
          flexWrap="wrap"
          sx={{ position: "absolute", top: 8, left: 8, right: 8, pointerEvents: "none" }}
        >
          {label && (
            <Chip
              label={label}
              size="small"
              sx={{ backgroundColor: ACCENT_COLOR, color: "#000000", fontWeight: "bold" }}
            />
          )}
          <DifficultyChip difficulty={challenge.difficulty} />
          {hasTimeTaken && (
            <Chip
              icon={
                <FontAwesomeIcon
                  icon={faClock}
                  style={{ color: "rgba(255,255,255,0.7)", fontSize: "0.7rem" }}
                />
              }
              label={secondsToDuration(submission.time_taken)}
              size="small"
              sx={{ backgroundColor: "rgba(0,0,0,0.6)", color: "rgba(255,255,255,0.85)" }}
            />
          )}
        </Stack>
      </Box>
      <Box sx={{ px: 1.5, pt: 0.75, pb: 1.25 }}>
        <Typography component="div" variant={large ? "h6" : "body1"} sx={{ lineHeight: 1.4 }}>
          <ChallengeInline challenge={challenge} submission={submission} showChallenge />
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mt: 0.25 }}>
          {formatDate(submission.date_achieved)}
        </Typography>
        {children && (
          <Typography variant="body2" sx={{ mt: 0.5 }}>
            {children}
          </Typography>
        )}
      </Box>
    </Box>
  );
}

function SubmissionRow({ submission }) {
  return (
    <Stack direction="row" columnGap={1} rowGap={0.25} alignItems="center" flexWrap="wrap">
      <DifficultyChip difficulty={submission.challenge.difficulty} />
      <ChallengeInline challenge={submission.challenge} submission={submission} showChallenge />
      <Typography variant="body2" color="text.secondary" sx={{ whiteSpace: "nowrap" }}>
        {formatDate(submission.date_achieved, "short")}
      </Typography>
    </Stack>
  );
}

function BarRow({ label, labelWidth, value, max, color }) {
  const percent = max > 0 ? (value / max) * 100 : 0;
  return (
    <Stack direction="row" alignItems="center" gap={1}>
      {label && <Box sx={{ width: labelWidth, flexShrink: 0, display: "flex" }}>{label}</Box>}
      <Box sx={{ flexGrow: 1, minWidth: 0 }}>
        <Box
          sx={{
            width: percent + "%",
            minWidth: "4px",
            height: label ? "22px" : "10px",
            backgroundColor: color,
            borderRadius: "4px",
          }}
        />
      </Box>
      <Typography
        variant="body2"
        sx={{ minWidth: "2.5em", textAlign: "right", fontWeight: "bold", fontVariantNumeric: "tabular-nums" }}
      >
        {formatNumber(value)}
      </Typography>
    </Stack>
  );
}

function ColumnChart({ items, height = 170, color = ACCENT_COLOR }) {
  const max = Math.max(1, ...items.map((item) => item.value));
  const labelHeight = 20;

  return (
    <Stack
      direction="row"
      alignItems="stretch"
      gap={{ xs: 0.5, sm: 1 }}
      sx={{ height: height, px: { xs: 0, sm: 1 } }}
    >
      {items.map((item) => (
        <Stack
          key={item.key}
          direction="column"
          onClick={item.onClick}
          role={item.onClick ? "button" : undefined}
          tabIndex={item.onClick ? 0 : undefined}
          onKeyDown={(event) => {
            if (item.onClick && event.key === "Enter") item.onClick();
          }}
          sx={{
            flex: 1,
            minWidth: 0,
            cursor: item.onClick ? "pointer" : "default",
            "&:hover .recap-column-bar, &:focus-visible .recap-column-bar": item.onClick
              ? { filter: "brightness(1.35)" }
              : {},
          }}
        >
          <Stack
            direction="column"
            justifyContent="flex-end"
            alignItems="center"
            sx={{ flex: 1, minHeight: 0 }}
          >
            <Typography
              variant="caption"
              sx={{
                height: labelHeight,
                lineHeight: labelHeight + "px",
                fontWeight: item.highlight ? "bold" : "normal",
                color: item.highlight ? color : "text.primary",
                fontVariantNumeric: "tabular-nums",
              }}
            >
              {item.value > 0 ? formatNumber(item.value) : ""}
            </Typography>
            <Box
              className="recap-column-bar"
              sx={{
                width: "100%",
                maxWidth: 64,
                height: `calc((100% - ${labelHeight}px) * ${item.value / max})`,
                minHeight: item.value > 0 ? "3px" : "1px",
                backgroundColor: item.highlight ? color : BAR_COLOR,
                borderRadius: "4px 4px 0 0",
              }}
            />
          </Stack>
          <Typography
            variant="caption"
            sx={{
              textAlign: "center",
              pt: 0.25,
              borderTop: "1px solid rgba(255,255,255,0.2)",
              fontWeight: item.highlight ? "bold" : "normal",
              color: item.highlight ? color : "text.secondary",
              whiteSpace: "nowrap",
              overflow: "hidden",
            }}
          >
            {item.label}
          </Typography>
        </Stack>
      ))}
    </Stack>
  );
}

function FactList({ children, sx = {} }) {
  return (
    <Box
      sx={{
        display: "grid",
        gridTemplateColumns: { xs: "1fr", sm: "auto 1fr" },
        columnGap: 2,
        rowGap: { xs: 0.25, sm: 1 },
        alignItems: "baseline",
        ...sx,
      }}
    >
      {children}
    </Box>
  );
}

function Fact({ icon, label, iconColor = undefined, children }) {
  return (
    <>
      <Typography
        variant="body2"
        color="text.secondary"
        sx={{ fontWeight: "bold", whiteSpace: "nowrap", mt: { xs: 0.75, sm: 0 } }}
      >
        <FontAwesomeIcon icon={icon} fixedWidth color={iconColor} style={{ marginRight: "6px" }} />
        {label}
      </Typography>
      <Box sx={{ minWidth: 0 }}>{children}</Box>
    </>
  );
}
//#endregion

//#region Utility
function getCurrentYear() {
  return new Date().getUTCFullYear();
}

function getRecapPath(playerId, year = null) {
  return `/wrapped/${playerId}` + (year === null ? "" : `/${year}`);
}

function getTileWidths(index, count) {
  const isLast = index === count - 1;
  const xs = isLast && count % 2 === 1 ? 12 : 6;
  if (count === 4) return { xs: xs, sm: 6 };
  if (count === 5) return { xs: xs, sm: index < 3 ? 4 : 6 };
  return { xs: xs, sm: 4 };
}

function isNewHardestTier(hardestDifficulty, hardestBefore) {
  return hardestDifficulty !== null && hardestBefore !== null && hardestDifficulty.sort > hardestBefore.sort;
}

function isBigChange(clears, previousClears) {
  if (Math.abs(clears - previousClears) < MIN_BOOM_DIFFERENCE) return false;
  return clears >= previousClears * BOOM_FACTOR || clears * BOOM_FACTOR <= previousClears;
}

function getVoteLeaning(votes) {
  const total = votes.for + votes.against + votes.indifferent;
  if (total < MIN_LEANING_VOTES) return null;

  const shares = ["for", "indifferent", "against"].map((vote) => ({
    vote: vote,
    share: votes[vote] / total,
  }));
  const topShare = Math.max(...shares.map((entry) => entry.share));
  if (topShare >= MIN_LEANING_SHARE) {
    return {
      isClear: true,
      isOpposed: false,
      votes: [shares.find((entry) => entry.share === topShare).vote],
    };
  }

  const close = shares.filter((entry) => entry.share >= topShare - LEANING_MARGIN).map((entry) => entry.vote);
  return {
    isClear: false,
    isOpposed: close.length === 2 && !close.includes("indifferent"),
    votes: close.length === shares.length ? [] : close,
  };
}

function isYapperComments(votes, community) {
  if (community === null || votes.comments === 0) return false;
  const hasLongAverage =
    votes.comments >= MIN_YAPPER_COMMENTS &&
    votes.comment_average >= community.comment_average * YAPPER_AVERAGE_FACTOR;
  const hasLongComment = votes.comment_longest >= community.comment_longest * YAPPER_LONGEST_FACTOR;
  return hasLongAverage || hasLongComment;
}

function buildTagStats(tagEntries, lookup) {
  const tagOrder = {};
  lookup.categories.forEach((category) =>
    (category.tags ?? []).forEach((tag) => (tagOrder[tag.id] = Object.keys(tagOrder).length)),
  );

  const stats = [];
  for (const tagEntry of tagEntries) {
    const info = lookup.tagsById[tagEntry.tag_id];
    if (!info || isImplicitTag(info.tag) || tagEntry.clears < MIN_TAG_CLEARS) continue;

    const values = tagEntry.values
      .filter((valueEntry) => lookup.valuesById[valueEntry.tag_value_id] !== undefined)
      .map((valueEntry) => {
        const valueInfo = lookup.valuesById[valueEntry.tag_value_id];
        return {
          value: valueInfo.value,
          index: valueInfo.index,
          weight: valueEntry.weight,
          share: valueEntry.weight / tagEntry.clears,
          previousShare:
            tagEntry.previous_clears > 0 ? valueEntry.previous_weight / tagEntry.previous_clears : null,
          quarterWeights: valueEntry.quarter_weights,
        };
      })
      .sort((a, b) => b.weight - a.weight || a.index - b.index);

    stats.push({
      tag: info.tag,
      category: info.category,
      clears: tagEntry.clears,
      previousClears: tagEntry.previous_clears,
      quarterClears: tagEntry.quarter_clears,
      values: values,
    });
  }
  return stats.sort((a, b) => tagOrder[a.tag.id] - tagOrder[b.tag.id]);
}

function getTagChanges(tagStats) {
  const changes = [];
  for (const stat of tagStats) {
    if (stat.clears < MIN_TAG_COMPARE_CLEARS || stat.previousClears < MIN_TAG_COMPARE_CLEARS) continue;
    for (const entry of stat.values) {
      const difference = entry.share - entry.previousShare;
      if (Math.abs(difference) >= MIN_TAG_CHANGE) {
        changes.push({ stat: stat, entry: entry, difference: difference });
      }
    }
  }
  return {
    more: changes
      .filter((change) => change.difference > 0)
      .sort((a, b) => b.difference - a.difference)
      .slice(0, MAX_TAG_CHANGES),
    less: changes
      .filter((change) => change.difference < 0)
      .sort((a, b) => a.difference - b.difference)
      .slice(0, MAX_TAG_CHANGES),
  };
}

function getTagSeasons(tagStats) {
  const seasons = [];
  for (const stat of tagStats) {
    const quarters = stat.quarterClears.map((clears, quarter) => {
      if (clears < MIN_QUARTER_CLEARS) return null;
      const ranked = stat.values
        .filter((entry) => entry.quarterWeights[quarter] > 0)
        .sort(
          (a, b) =>
            b.quarterWeights[quarter] - a.quarterWeights[quarter] || b.weight - a.weight || a.index - b.index,
        );
      if (ranked.length === 0) return null;
      return { value: ranked[0].value, share: ranked[0].quarterWeights[quarter] / clears };
    });
    const favorites = quarters.filter((favorite) => favorite !== null);
    const distinctFavorites = new Set(favorites.map((favorite) => favorite.value.id));
    if (favorites.length >= 2 && distinctFavorites.size >= 2) {
      seasons.push({ stat: stat, quarters: quarters });
    }
  }
  return seasons.slice(0, MAX_SEASON_TAGS);
}

function formatPercent(share) {
  return Math.round(share * 100) + "%";
}

function formatNumber(number) {
  return number.toLocaleString(getNavigatorLanguage());
}

function formatDate(date, month = "long") {
  return new Date(date).toLocaleDateString(getNavigatorLanguage(), {
    month: month,
    day: "numeric",
    timeZone: "UTC",
  });
}

function getMonthName(month, format) {
  return new Date(Date.UTC(2024, month, 1)).toLocaleDateString(getNavigatorLanguage(), {
    month: format,
    timeZone: "UTC",
  });
}
//#endregion
