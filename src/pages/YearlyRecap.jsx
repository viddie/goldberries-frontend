import { Box, Chip, Grid, MenuItem, Stack, TextField, Tooltip, Typography } from "@mui/material";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faArrowLeft,
  faArrowRight,
  faCalendarDay,
  faCalendarDays,
  faClock,
  faFire,
  faFlagCheckered,
  faHourglassHalf,
  faRankingStar,
  faStopwatch,
  faTrophy,
  faUserCheck,
} from "@fortawesome/free-solid-svg-icons";
import { Link, Navigate, useNavigate, useParams } from "react-router-dom";
import { Trans, useTranslation } from "react-i18next";

import { useAuth } from "../hooks/AuthProvider";
import { useAppSettings } from "../hooks/AppSettingsProvider";
import { getQueryData, useGetPlayerYearlyRecap } from "../hooks/useApi";
import {
  BasicContainerBox,
  CustomIconButton,
  ErrorDisplay,
  HeadTitle,
  LoadingSpinner,
  ObjectName,
  ShareButton,
  StyledLink,
} from "../components/basic";
import {
  CampaignIcon,
  ChallengeInline,
  DifficultyChip,
  ObjectiveIcon,
  PlayerSelect,
} from "../components/goldberries";
import { PlaceholderImage } from "../components/PlaceholderImage";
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
const CARD_BORDER = "1px solid rgba(255,255,255,0.12)";
const BAR_COLOR = "rgba(255,255,255,0.3)";
const MIN_CAMPAIGN_CLEARS = 2;
const MIN_BUSIEST_DAY_CLEARS = 2;
const MIN_STREAK_DAYS = 2;
const MIN_RAREST_CLEARS = 2;
const MAX_TOP_PERCENT = 50;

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
          <Trans
            t={t}
            i18nKey="login_hint"
            components={{ loginLink: <StyledLink to="/login/yearly-recap" /> }}
          />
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
            sx={{ color: ACCENT_COLOR, fontWeight: "bold", letterSpacing: "0.15em", lineHeight: 1.5 }}
          >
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
                <Stack direction="row" justifyContent="space-between" gap={3} sx={{ width: "100%" }}>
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
  const navigate = useNavigate();
  const { year, totals, years } = data;

  const isCurrentYear = year === getCurrentYear();
  const isFirstYear = totals.clears > 0 && totals.lifetime_before === 0;
  const hasClears = totals.clears > 0;

  return (
    <Stack direction="column" gap={4}>
      {(isCurrentYear || isFirstYear) && (
        <Stack direction="row" alignItems="center" gap={1} flexWrap="wrap">
          {isFirstYear && (
            <Chip
              label={t("header.first_year")}
              size="small"
              sx={{ backgroundColor: ACCENT_COLOR, color: "#000000", fontWeight: "bold" }}
            />
          )}
          {isCurrentYear && (
            <Typography variant="body2" color="text.secondary">
              {t("header.in_progress", { year: year })}
            </Typography>
          )}
        </Stack>
      )}

      {!hasClears && (
        <Typography variant="h6" color="text.secondary" sx={{ textAlign: "center", py: 4 }}>
          {t("empty", { year: year })}
        </Typography>
      )}

      {hasClears && (
        <>
          <RecapTiles data={data} />
          <RecapTiers byDifficulty={data.by_difficulty} />
          <RecapHardest data={data} />
          <RecapFirstClears submissions={data.first_clears} total={totals.first_clears} />
          <RecapActivity data={data} isCurrentYear={isCurrentYear} />
          <RecapTime data={data} />
          <RecapCampaigns campaigns={data.top_campaigns} />
          <RecapObjectives objectives={data.by_objective} fullClears={totals.full_clears} />
          <RecapStanding data={data} />
        </>
      )}

      {years.length > 1 && (
        <RecapSection title={t("years.title")}>
          <ColumnChart
            items={years.map((entry) => ({
              key: entry.year,
              label: entry.year,
              value: entry.clears,
              highlight: entry.year === year,
              onClick: () => navigate(getRecapPath(data.player.id, entry.year), { replace: true }),
            }))}
          />
          {hasClears && totals.lifetime_before > 0 && (
            <Typography variant="body2" color="text.secondary" sx={{ mt: 1.5 }}>
              {t("years.lifetime", {
                before: formatNumber(totals.lifetime_before),
                after: formatNumber(totals.lifetime_after),
                year: year,
              })}
            </Typography>
          )}
        </RecapSection>
      )}

      {totals.verified_submissions > 0 && (
        <FactList>
          <Fact icon={faUserCheck} label={t("team.label")}>
            {t("team.verified", {
              count: totals.verified_submissions,
              formatted: formatNumber(totals.verified_submissions),
              year: year,
            })}
          </Fact>
        </FactList>
      )}

      <Typography variant="caption" color="text.secondary">
        * {t("footnote")}
      </Typography>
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
  if (previousYear !== undefined) {
    const difference = totals.clears - previousYear.clears;
    if (difference > 0) {
      comparison = t("clears_more", { difference: formatNumber(difference), year: year - 1 });
    } else if (difference < 0) {
      comparison = t("clears_fewer", { difference: formatNumber(-difference), year: year - 1 });
    } else {
      comparison = t("clears_same", { year: year - 1 });
    }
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

function StatTile({ label, value, sub, accent = false }) {
  return (
    <Box
      sx={{
        height: "100%",
        p: { xs: 1.5, sm: 2 },
        backgroundColor: CARD_BACKGROUND,
        border: CARD_BORDER,
        borderRadius: 2,
        borderTop: accent ? `3px solid ${ACCENT_COLOR}` : CARD_BORDER,
      }}
    >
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
    <RecapSection title={t("title")}>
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
  const { hardest, hardest_before } = data;

  if (hardest.length === 0) return null;

  const isNewBest = isNewHardestTier(hardest[0].challenge.difficulty, hardest_before);

  return (
    <RecapSection title={t("title")}>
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
            <HighlightCard submission={submission} label={"#" + (index + 1)} large={index === 0} />
          </Grid>
        ))}
      </Grid>
    </RecapSection>
  );
}
//#endregion

//#region First Clears
function RecapFirstClears({ submissions, total }) {
  const { t } = useTranslation(undefined, { keyPrefix: "yearly_recap.first_clears" });

  if (total === 0) return null;

  const remaining = total - submissions.length;

  return (
    <RecapSection
      title={t("title")}
      subtitle={t("description", { count: total, formatted: formatNumber(total) })}
    >
      <Stack direction="column" gap={1}>
        {submissions.map((submission) => (
          <SubmissionRow key={submission.id} submission={submission} />
        ))}
      </Stack>
      {remaining > 0 && (
        <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
          {t("more", { count: remaining, formatted: formatNumber(remaining) })}
        </Typography>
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
    <RecapSection title={t("title")} subtitle={t("subtitle")}>
      <ColumnChart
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
    <RecapSection
      title={t("title")}
      subtitle={t("subtitle", {
        count: totals.time_taken_count,
        formatted: formatNumber(totals.time_taken_count),
        total: formatNumber(totals.clears),
      })}
    >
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
    </RecapSection>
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
    <RecapSection title={t("title")}>
      <Stack direction="column" gap={1.25}>
        {campaigns.map(({ campaign, clears }) => (
          <Box key={campaign.id}>
            <Stack direction="row" alignItems="center" gap={1} sx={{ mb: 0.25 }}>
              <CampaignIcon campaign={campaign} height="1.2em" />
              <StyledLink to={`/campaign/${campaign.id}`} style={{ overflowWrap: "anywhere" }}>
                <ObjectName>{getCampaignName(campaign, t_g, true)}</ObjectName>
              </StyledLink>
            </Stack>
            <BarRow value={clears} max={max} color={ACCENT_COLOR} />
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
    <RecapSection title={t("title")}>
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
          {t("full_clears", { count: fullClears, formatted: formatNumber(fullClears) })}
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
        backgroundColor: CARD_BACKGROUND,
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
    <RecapSection title={t("title")}>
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

//#region Shared Components
function RecapSection({ title, subtitle, children }) {
  return (
    <Box component="section">
      <Typography variant="h5" sx={{ fontWeight: "bold" }}>
        {title}
      </Typography>
      {subtitle && (
        <Typography variant="body2" color="text.secondary">
          {subtitle}
        </Typography>
      )}
      <Box sx={{ mt: 1.5 }}>{children}</Box>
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
        backgroundColor: CARD_BACKGROUND,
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
                background: `linear-gradient(to bottom, transparent 0%, ${CARD_BACKGROUND} 100%)`,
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

function ColumnChart({ items, height = 170 }) {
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
                color: item.highlight ? ACCENT_COLOR : "text.primary",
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
                backgroundColor: item.highlight ? ACCENT_COLOR : BAR_COLOR,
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
              color: item.highlight ? ACCENT_COLOR : "text.secondary",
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

function Fact({ icon, label, children }) {
  return (
    <>
      <Typography
        variant="body2"
        color="text.secondary"
        sx={{ fontWeight: "bold", whiteSpace: "nowrap", mt: { xs: 0.75, sm: 0 } }}
      >
        <FontAwesomeIcon icon={icon} fixedWidth style={{ marginRight: "6px" }} />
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
  return `/yearly-recap/${playerId}` + (year === null ? "" : `/${year}`);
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
