import { faEdit, faPlus, faTrash } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  Autocomplete,
  Button,
  ButtonGroup,
  Chip,
  FormHelperText,
  Stack,
  Tab,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TablePagination,
  TableRow,
  Tabs,
  TextField,
  Typography,
} from "@mui/material";
import { useState } from "react";
import { Trans, useTranslation } from "react-i18next";
import { toast } from "react-toastify";

import {
  BasicContainerBox,
  CustomIconButton,
  ErrorDisplay,
  HeadTitle,
  LoadingSpinner,
  StyledLink,
} from "../../components/basic";
import { CampaignSelect, FullMapSelect } from "../../components/goldberries";
import {
  getQueryData,
  useDeleteSearchAbbreviations,
  useGetSearchAbbreviations,
  usePostSearchAbbreviations,
} from "../../hooks/useApi";
import { CustomModal, ModalButtons, useModal } from "../../hooks/useModal";
import { getCampaignName, getMapNameClean } from "../../util/data_util";

const TYPES = ["campaign", "map"];
const MAX_ABBREVIATION_LENGTH = 64;

export function PageManageSearchAbbreviations() {
  const { t } = useTranslation(undefined, { keyPrefix: "manage.search_abbreviations" });

  return (
    <BasicContainerBox maxWidth="md" modern>
      <HeadTitle title={t("title")} />
      <Typography variant="h4">{t("title")}</Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
        {t("description")}
      </Typography>
      <ManageSearchAbbreviations />
    </BasicContainerBox>
  );
}

function ManageSearchAbbreviations() {
  const { t } = useTranslation(undefined, { keyPrefix: "manage.search_abbreviations" });
  const { t: t_g } = useTranslation(undefined, { keyPrefix: "general" });
  const [type, setType] = useState("campaign");
  const [filter, setFilter] = useState("");
  const [page, setPage] = useState(0);
  const [perPage, setPerPage] = useState(50);

  const query = useGetSearchAbbreviations();
  const { mutate: deleteAbbreviations } = useDeleteSearchAbbreviations(() =>
    toast.success(t("feedback.deleted")),
  );
  const editModal = useModal();
  const deleteModal = useModal(null, (cancelled, { type, entry }) => {
    if (!cancelled) deleteAbbreviations({ type, id: entry.id });
  });

  if (query.isLoading) {
    return <LoadingSpinner />;
  } else if (query.isError) {
    return <ErrorDisplay error={query.error} />;
  }

  const data = getQueryData(query);
  const entries = data[type].filter((entry) => matchesFilter(entry, type, filter, t_g));
  const lastPage = perPage === -1 ? 0 : Math.max(0, Math.ceil(entries.length / perPage) - 1);
  const currentPage = Math.min(page, lastPage);
  const visibleEntries =
    perPage === -1 ? entries : entries.slice(currentPage * perPage, (currentPage + 1) * perPage);

  return (
    <Stack direction="column" gap={2}>
      <Tabs
        value={type}
        onChange={(_, newType) => {
          setType(newType);
          setPage(0);
        }}
      >
        {TYPES.map((value) => (
          <Tab key={value} value={value} label={`${t_g(value, { count: 5 })} (${data[value].length})`} />
        ))}
      </Tabs>

      <Stack direction={{ xs: "column", sm: "row" }} gap={2} alignItems={{ xs: "stretch", sm: "center" }}>
        <TextField
          label={t("filter")}
          value={filter}
          onChange={(event) => {
            setFilter(event.target.value);
            setPage(0);
          }}
          size="small"
          sx={{ flexGrow: 1 }}
        />
        <Button
          variant="contained"
          startIcon={<FontAwesomeIcon icon={faPlus} size="sm" />}
          onClick={() => editModal.open({ type, entry: null })}
          sx={{ whiteSpace: "nowrap" }}
        >
          {t("buttons.add")}
        </Button>
      </Stack>

      <TableContainer>
        <Table size="small">
          <TableHead>
            <TableRow>
              <TableCell>{t_g(type, { count: 1 })}</TableCell>
              <TableCell>{t("abbreviations")}</TableCell>
              <TableCell width={1} align="center">
                {t("actions")}
              </TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {visibleEntries.length === 0 && (
              <TableRow>
                <TableCell colSpan={3}>{t("no_entries")}</TableCell>
              </TableRow>
            )}
            {visibleEntries.map((entry) => (
              <AbbreviationsRow
                key={entry.id}
                entry={entry}
                type={type}
                onEdit={() => editModal.open({ type, entry })}
                onDelete={() => deleteModal.open({ type, entry })}
              />
            ))}
          </TableBody>
        </Table>
      </TableContainer>
      <TablePagination
        rowsPerPageOptions={[25, 50, 100, { value: -1, label: t_g("all") }]}
        component="div"
        count={entries.length}
        rowsPerPage={perPage}
        labelRowsPerPage={t_g("table_rows_per_page")}
        page={currentPage}
        onPageChange={(_, newPage) => setPage(newPage)}
        onRowsPerPageChange={(event) => {
          setPerPage(parseInt(event.target.value));
          setPage(0);
        }}
        slotProps={{ select: { MenuProps: { disableScrollLock: true } } }}
      />

      <CustomModal modalHook={editModal} options={{ hideFooter: true }}>
        {editModal.data && (
          <FormSearchAbbreviations
            type={editModal.data.type}
            entry={editModal.data.entry}
            entries={data[editModal.data.type]}
            onSave={() => editModal.close()}
          />
        )}
      </CustomModal>
      <CustomModal
        modalHook={deleteModal}
        options={{ title: t("modals.delete.title") }}
        actions={[ModalButtons.cancel, ModalButtons.delete]}
      >
        {deleteModal.data && (
          <DeleteDescription type={deleteModal.data.type} entry={deleteModal.data.entry} />
        )}
      </CustomModal>
    </Stack>
  );
}

function AbbreviationsRow({ entry, type, onEdit, onDelete }) {
  const { t } = useTranslation(undefined, { keyPrefix: "manage.search_abbreviations" });
  const { t: t_g } = useTranslation(undefined, { keyPrefix: "general" });
  const name = getEntryName(entry, type, t_g);

  return (
    <TableRow>
      <TableCell>
        {name === null ? (
          <Typography variant="body2" color="text.secondary" fontStyle="italic">
            {t("deleted_" + type, { id: entry.id })}
          </Typography>
        ) : (
          <StyledLink to={`/${type}/${entry.id}`}>{name}</StyledLink>
        )}
        <MapCampaignName map={entry.map} />
      </TableCell>
      <TableCell>
        <Stack direction="row" gap={0.5} flexWrap="wrap">
          {entry.abbreviations.map((abbreviation) => (
            <Chip key={abbreviation} label={abbreviation} size="small" />
          ))}
        </Stack>
      </TableCell>
      <TableCell width={1}>
        <ButtonGroup>
          <CustomIconButton
            variant="contained"
            onClick={onEdit}
            disabled={name === null}
            aria-label={t("buttons.edit")}
          >
            <FontAwesomeIcon icon={faEdit} />
          </CustomIconButton>
          <CustomIconButton
            variant="outlined"
            color="error"
            onClick={onDelete}
            aria-label={t("buttons.delete")}
          >
            <FontAwesomeIcon icon={faTrash} />
          </CustomIconButton>
        </ButtonGroup>
      </TableCell>
    </TableRow>
  );
}

function DeleteDescription({ type, entry }) {
  const { t: t_g } = useTranslation(undefined, { keyPrefix: "general" });

  return (
    <>
      <Typography variant="body1">
        <Trans
          i18nKey="manage.search_abbreviations.modals.delete.description"
          values={{ name: getEntryName(entry, type, t_g) ?? `#${entry.id}` }}
        />
      </Typography>
      <MapCampaignName map={entry.map} />
    </>
  );
}

function MapCampaignName({ map }) {
  const { t: t_g } = useTranslation(undefined, { keyPrefix: "general" });
  if (!map || isSameName(map)) return null;

  return (
    <Typography variant="caption" color="text.secondary" component="div">
      {getCampaignName(map.campaign, t_g)}
    </Typography>
  );
}

function FormSearchAbbreviations({ type, entry, entries, onSave }) {
  const { t } = useTranslation(undefined, { keyPrefix: "manage.search_abbreviations" });
  const { t: t_g } = useTranslation(undefined, { keyPrefix: "general" });
  const [target, setTarget] = useState(null);
  const [abbreviations, setAbbreviations] = useState(entry?.abbreviations ?? []);
  const { mutate: saveAbbreviations, isLoading } = usePostSearchAbbreviations(() => {
    toast.success(t("feedback.saved"));
    onSave();
  });

  const isNew = entry === null;
  const targetId = entry?.id ?? target?.id ?? null;
  const existingEntry = isNew ? entries.find((other) => other.id === targetId) : undefined;
  const isTooLong = abbreviations.some((abbreviation) => abbreviation.length > MAX_ABBREVIATION_LENGTH);

  const onSelectTarget = (newTarget) => {
    setTarget(newTarget);
    const existing = entries.find((other) => other.id === newTarget?.id);
    setAbbreviations((current) => {
      const added = current.filter((value) => !existingEntry?.abbreviations.includes(value));
      return normalizeAbbreviations([...(existing?.abbreviations ?? []), ...added]);
    });
  };

  return (
    <Stack direction="column" gap={2}>
      <Typography variant="h6">{t(isNew ? "form.title_new" : "form.title_edit")}</Typography>
      {!isNew && (
        <div>
          <Typography variant="body1">{getEntryName(entry, type, t_g)}</Typography>
          <MapCampaignName map={entry.map} />
        </div>
      )}
      {isNew && type === "campaign" && <CampaignSelect selected={target} setSelected={onSelectTarget} />}
      {isNew && type === "map" && <FullMapSelect value={target} setValue={onSelectTarget} />}
      {existingEntry && (
        <Typography variant="body2" color="text.secondary">
          {t("form.existing_note_" + type)}
        </Typography>
      )}
      <div>
        <Autocomplete
          multiple
          freeSolo
          autoSelect
          options={[]}
          value={abbreviations}
          onChange={(_, values) => setAbbreviations(normalizeAbbreviations(values))}
          renderInput={(params) => (
            <TextField {...params} label={t("abbreviations")} error={isTooLong} />
          )}
        />
        <FormHelperText error={isTooLong} sx={{ mx: 1.75 }}>
          {isTooLong ? t("form.too_long", { count: MAX_ABBREVIATION_LENGTH }) : t("form.abbreviations_note")}
        </FormHelperText>
      </div>
      <Button
        variant="contained"
        fullWidth
        disabled={isLoading || targetId === null || isTooLong}
        onClick={() => {
          if (abbreviations.length === 0) {
            toast.error(t("form.required"));
            return;
          }
          saveAbbreviations({ type, id: targetId, abbreviations });
        }}
      >
        {t_g("modals.buttons.save")}
      </Button>
    </Stack>
  );
}

//#region Utility Functions
function getEntryName(entry, type, t_g) {
  const object = entry[type];
  if (object === null) return null;
  if (type === "campaign") return getCampaignName(object, t_g);
  return getMapNameClean(object, object.campaign, t_g, !isSameName(object));
}

function isSameName(map) {
  return map.name === map.campaign.name;
}

function matchesFilter(entry, type, filter, t_g) {
  const search = filter.trim().toLowerCase();
  const campaignName = entry.map ? getCampaignName(entry.map.campaign, t_g) : "";
  const texts = [getEntryName(entry, type, t_g) ?? "", campaignName, ...entry.abbreviations];
  return texts.some((text) => text.toLowerCase().includes(search));
}

function normalizeAbbreviations(values) {
  const abbreviations = values
    .flatMap((value) => value.split(","))
    .map((value) => value.trim().toLowerCase())
    .filter((value) => value !== "");
  return [...new Set(abbreviations)];
}
//#endregion
