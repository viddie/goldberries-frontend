import { useTheme } from "@emotion/react";
import { useEffect, useState } from "react";
import { useLocalStorage } from "@uidotdev/usehooks";
import {
  Box,
  Paper,
  Skeleton,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TablePagination,
  TableRow,
  Tooltip,
  Typography,
  useMediaQuery,
} from "@mui/material";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";

import {
  CampaignIcon,
  DifficultyChip,
  ObjectiveIcon,
  PlayerChip,
  SubmissionFcIcon,
  VerificationStatusChip,
  VerifierNotesIcon,
  ObsoleteIcon,
} from "../goldberries";
import { ErrorDisplay, ObjectName, StyledLink } from "../basic";
import { getChallengeCampaign, getChallengeSuffix, getMapName } from "../../util/data_util";
import { getQueryData, useGetRecentSubmissions } from "../../hooks/useApi";

export function RecentSubmissionsHeadless({
  verified,
  playerId,
  showChip = false,
  hideIfEmpty = false,
  paginationOptional = false,
  chipSx = {},
}) {
  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useLocalStorage(
    "recent_submissions_per_page_" + (playerId === null ? "general" : "player"),
    10,
  );
  const query = useGetRecentSubmissions(verified, page, perPage, null, playerId);

  useEffect(() => {
    setPage(1);
  }, [verified, playerId]);

  const data = getQueryData(query) ?? {
    submissions: null,
    page: 1,
    max_count: perPage,
  };

  if (hideIfEmpty && data.submissions !== null && data.submissions.length === 0) {
    return null;
  }

  return (
    <>
      {showChip && (
        <VerificationStatusChip
          isVerified={verified}
          sx={{ mb: 1, ...chipSx }}
          i18keySuffix="submissions_suffix"
          size="small"
        />
      )}
      {/* {query.isLoading && <LoadingSpinner />} */}
      {query.isError && <ErrorDisplay error={query.error} />}
      {(query.isLoading || query.isSuccess) && (
        <RecentSubmissionsTable
          verified={verified}
          data={data}
          page={page}
          perPage={perPage}
          setPage={setPage}
          setPerPage={setPerPage}
          hasPlayer={playerId !== null}
          paginationOptional={paginationOptional}
        />
      )}
    </>
  );
}
function RecentSubmissionsTable({
  verified,
  data,
  page,
  perPage,
  setPage,
  setPerPage,
  hasPlayer = false,
  paginationOptional = false,
}) {
  const { t } = useTranslation(undefined, { keyPrefix: "components.recent_submissions" });
  const { t: t_g } = useTranslation(undefined, { keyPrefix: "general" });
  const noFoundStr = verified === null ? t("no_pending") : verified ? t("no_verified") : t("no_rejected");
  const isLoading = data.submissions === null;
  const hasSubmissions = data.submissions !== null && data.submissions.length > 0;
  const hasMoreThanOnePage = data.max_count !== null && data.max_count > perPage;
  const showPagination =
    isLoading || (hasSubmissions && (!paginationOptional || hasMoreThanOnePage || perPage > 25));
  return (
    <TableContainer component={Paper}>
      {showPagination && (
        <RecentSubmissionsTablePagination
          isLoading={isLoading}
          count={data.max_count}
          page={page}
          perPage={perPage}
          setPage={setPage}
          setPerPage={setPerPage}
        />
      )}
      <Table size="small">
        {(isLoading || hasSubmissions) && (
          <TableHead>
            <TableRow>
              <TableCell sx={{ pl: 1.5, pr: 0.5 }}>{t_g("submission", { count: 1 })}</TableCell>
              {!hasPlayer && (
                <TableCell align="center" sx={{ pr: 0.5, pl: 1 }}>
                  {t_g("player", { count: 1 })}
                </TableCell>
              )}
              <TableCell align="center" sx={{ pr: 1, pl: 1 }}>
                {t_g("difficulty", { count: 1 })}
              </TableCell>
            </TableRow>
          </TableHead>
        )}
        <TableBody>
          {data.submissions === null ? (
            Array.from({ length: perPage }).map((_, index) => (
              <RecentSubmissionsTableRowFakeout key={index} hasPlayer={hasPlayer} />
            ))
          ) : !hasSubmissions ? (
            <>
              <TableRow>
                <TableCell colSpan={hasPlayer ? 4 : 3} align="center">
                  <Typography variant="body1">{noFoundStr}</Typography>
                </TableCell>
              </TableRow>
            </>
          ) : (
            data.submissions.map((submission) => (
              <RecentSubmissionsTableRow key={submission.id} submission={submission} hasPlayer={hasPlayer} />
            ))
          )}
        </TableBody>
      </Table>
    </TableContainer>
  );
}
function RecentSubmissionsTablePagination({ isLoading, count, page, perPage, setPage, setPerPage }) {
  const { t } = useTranslation(undefined, { keyPrefix: "components.recent_submissions" });
  const theme = useTheme();
  const paginationProps = {
    component: "div",
    count: isLoading ? -1 : (count ?? -1),
    page: page - 1,
    rowsPerPage: perPage,
    rowsPerPageOptions: [10, 15, 25, 50, 100],
    labelRowsPerPage: t("submissions_per_page"),
    sx: {
      borderBottom: `1px solid ${theme.palette.tableRowBorder}`,
      ".MuiTablePagination-toolbar": {
        minHeight: 40,
      },
      ".MuiTablePagination-selectLabel, .MuiTablePagination-displayedRows": {
        marginTop: "6px",
        marginBottom: "6px",
      },
    },
    slotProps: {
      select: {
        MenuProps: {
          disableScrollLock: true,
        },
      },
      actions: {
        previousButton: { size: "small" },
        nextButton: { size: "small" },
      },
    },
  };

  if (isLoading) {
    return (
      <TablePagination
        {...paginationProps}
        onPageChange={() => undefined}
        labelDisplayedRows={() => <Skeleton variant="text" width={70} />}
        onRowsPerPageChange={() => undefined}
      />
    );
  }

  return (
    <TablePagination
      {...paginationProps}
      onPageChange={(event, newPage) => setPage(newPage + 1)}
      onRowsPerPageChange={(event) => {
        setPerPage(event.target.value);
        setPage(1);
      }}
    />
  );
}
function RecentSubmissionsTableRowFakeout({ hasPlayer }) {
  return (
    <TableRow>
      <TableCell sx={{ width: "99%", pl: 1.5, pr: 0.5 }}>
        <Skeleton variant="text" width={25 + Math.random() * 75 + "%"} />
      </TableCell>
      {!hasPlayer && (
        <TableCell sx={{ pl: 1, pr: 0.5 }}>
          <Skeleton variant="text" width={90} height={24} />
        </TableCell>
      )}
      <TableCell sx={{ pl: 0.5, pr: 1 }}>
        <Skeleton variant="text" width={50} height={24} sx={{ mx: "auto" }} />
      </TableCell>
    </TableRow>
  );
}
function RecentSubmissionsTableRow({ submission, hasPlayer }) {
  const { t } = useTranslation(undefined, { keyPrefix: "components.recent_submissions" });
  const theme = useTheme();
  const challenge = submission.challenge;
  const new_challenge = submission.new_challenge;
  const map = challenge?.map;
  const campaign = getChallengeCampaign(challenge);
  const mapName = map ? getMapName(map, campaign, false) : null;
  const campaignNameSame = campaign?.name === mapName;

  const isMdScreen = useMediaQuery(theme.breakpoints.up("md"));

  const isAnnoyingCampaignName =
    isMdScreen && challenge && campaign.name.length > 20 && !campaign.name.includes(" ");
  const isAnnoyingMapName =
    isMdScreen && challenge && mapName && mapName.length > 20 && !mapName.includes(" ");

  return (
    <TableRow
      key={submission.id}
      sx={{
        "&:hover": { backgroundColor: theme.palette.background.lightShade, cursor: "pointer" },
        transition: "0.1s background",
      }}
    >
      <TableCell sx={{ width: "99%", p: 0 }}>
        <Link
          to={"/submission/" + submission.id}
          style={{ display: "block", textDecoration: "none", color: "inherit", padding: "5px 4px 5px 12px" }}
        >
          <Stack direction="row" spacing={1} alignItems="center">
            {challenge ? (
              <>
                <CampaignIcon campaign={campaign} />
                {!campaignNameSame && (
                  <>
                    <StyledLink
                      to={"/campaign/" + campaign.id}
                      style={{ wordBreak: isAnnoyingCampaignName ? "break-all" : "unset" }}
                    >
                      <ObjectName>{campaign.name}</ObjectName>
                    </StyledLink>
                    {map && <Typography>-</Typography>}
                  </>
                )}
                {map && (
                  <StyledLink
                    to={"/map/" + map.id}
                    style={{ wordBreak: isAnnoyingMapName ? "break-all" : "unset" }}
                  >
                    <ObjectName>{mapName}</ObjectName>
                  </StyledLink>
                )}
                {getChallengeSuffix(challenge) !== null && (
                  <Typography variant="body2" color={theme.palette.text.secondary}>
                    <ObjectName>[{getChallengeSuffix(challenge)}]</ObjectName>
                  </Typography>
                )}
                <ObjectiveIcon objective={challenge.objective} challenge={challenge} height="1.3em" />
              </>
            ) : (
              <Typography variant="body2" color={theme.palette.text.secondary}>
                <Tooltip title={new_challenge.description ?? t("new_challenge_note")}>
                  <ObjectName>
                    {t("new_challenge")} {new_challenge.name}
                  </ObjectName>
                </Tooltip>
              </Typography>
            )}
            <SubmissionFcIcon submission={submission} height="1.3em" />
            {submission.is_obsolete && <ObsoleteIcon />}
            {submission.verifier_notes && (
              <VerifierNotesIcon notes={submission.verifier_notes} fontSize="1.0em" />
            )}
          </Stack>
        </Link>
      </TableCell>
      {!hasPlayer && (
        <TableCell align="center" sx={{ pl: 1, pr: 0.5, py: 0, position: "relative" }}>
          <CellLinkOverlay to={"/submission/" + submission.id} />
          {/* Player chip has its own link, so it is placed above the overlay */}
          <Box sx={{ position: "relative", display: "inline-block" }}>
            <PlayerChip player={submission.player} size="small" trimLongNames />
          </Box>
        </TableCell>
      )}
      <TableCell align="center" sx={{ px: 1, py: 0.5, position: "relative" }}>
        <DifficultyChip difficulty={challenge ? challenge.difficulty : submission.suggested_difficulty} />
        <CellLinkOverlay to={"/submission/" + submission.id} />
      </TableCell>
    </TableRow>
  );
}

// Link covering the entire table cell, regardless of how tall the row is
function CellLinkOverlay({ to }) {
  return <Link to={to} style={{ position: "absolute", inset: 0 }} />;
}
