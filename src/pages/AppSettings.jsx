import {
  Box,
  Button,
  Checkbox,
  Divider,
  FormControlLabel,
  Grid,
  IconButton,
  MenuItem,
  Select,
  Slider,
  Stack,
  Tab,
  Tabs,
  TextField,
  Tooltip,
  Typography,
  createFilterOptions,
  useTheme,
} from "@mui/material";
import { Controller, useForm } from "react-hook-form";
import { useEffect, useState } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faCheck, faDownload, faInfoCircle } from "@fortawesome/free-solid-svg-icons";
import { useNavigate } from "react-router-dom";
import { useLocalStorage } from "@uidotdev/usehooks";
import { MuiColorInput } from "mui-color-input";
import { useTranslation } from "react-i18next";

import { COLOR_PRESETS, useAppSettings } from "../hooks/AppSettingsProvider";
import {
  IS_DEBUG,
  getDifficultiesSorted,
  getDifficultyChipName,
  getNewDifficultyColors,
} from "../util/constants";
import i18n, { LANGUAGES } from "../i18n/config";
import {
  BasicContainerBox,
  getErrorMessage,
  HeadTitle,
  LanguageFlag,
  LoadingSpinner,
} from "../components/basic";
import { ROLES, setDevAccountOverride, useAuth } from "../hooks/AuthProvider";
import { useGetDevAccountOverride } from "../hooks/useApi";
import { AccountSelect } from "../components/goldberries";

const DEV_ACCOUNT_FILTER = createFilterOptions({ limit: 100 });
const CHIP_IMAGE = { height: 24, paddingX: 8, fontSize: 13, scale: 8 };

export function PageAppSettings({ isModal = false }) {
  const { t } = useTranslation(undefined, { keyPrefix: "app_settings" });
  const navigate = useNavigate();
  const [selectedTab, setSelectedTab] = useLocalStorage("settings_tab", "general");

  const setTab = (tab) => {
    setSelectedTab(tab);
    if (isModal) return;

    if (tab === "visual") {
      navigate("/settings", { replace: true });
    } else {
      navigate(`/settings/${tab}`, { replace: true });
    }
  };

  const containerSx = { mt: 0 };
  if (isModal) {
    containerSx.border = "unset";
    containerSx.borderRadius = "unset";
  }

  return (
    <BasicContainerBox maxWidth="md" sx={containerSx} containerSx={containerSx} ignoreNewMargins={isModal}>
      <HeadTitle title={t("title")} />
      <Typography variant="h4" gutterBottom>
        {t("title")}
      </Typography>
      <Tabs
        value={selectedTab}
        onChange={(event, newValue) => setTab(newValue)}
        variant="scrollable"
        scrollButtons="auto"
        sx={{ mb: 2 }}
      >
        <Tab label={t("tabs.general.label")} value="general" />
        <Tab label={t("tabs.visual.label")} value="visual" />
        <Tab label={t("tabs.difficulty_colors.label")} value="difficulty-colors" />
        {IS_DEBUG && <Tab label={t("tabs.dev.label")} value="dev" />}
      </Tabs>
      {selectedTab === "general" && <AppSettingsGeneralForm />}
      {selectedTab === "visual" && <AppSettingsVisualForm />}
      {selectedTab === "difficulty-colors" && <AppSettingsDifficultyColorsForm />}
      {IS_DEBUG && selectedTab === "dev" && <AppSettingsDevForm />}
    </BasicContainerBox>
  );
}

export function AppSettingsGeneralForm() {
  const { t } = useTranslation(undefined, { keyPrefix: "app_settings.tabs.general" });
  const { settings, setSettings } = useAppSettings();
  const { showAverageTimeTaken, ...generalSettings } = settings.general;

  const form = useForm({
    defaultValues: {
      ...generalSettings,
      showPendingSubmissions: settings.general.showPendingSubmissions ?? true,
      showMedianTimeTaken: settings.general.showMedianTimeTaken ?? showAverageTimeTaken ?? true,
      enableSearchHistory: settings.general.enableSearchHistory ?? true,
    },
  });
  const doSubmit = (data) => {
    setSettings({
      ...settings,
      general: {
        ...data,
      },
    });
  };

  useEffect(() => {
    const subscription = form.watch(form.handleSubmit(doSubmit));
    return () => subscription.unsubscribe();
  }, [form.handleSubmit, form.watch]);

  //April fools is the first of April
  const isAprilFools = new Date().getMonth() === 3 && new Date().getDate() === 1;

  return (
    <form>
      <SettingsEntry title={t("language")}>
        {/* We dont set the language to the regular app settings */}
        <Select fullWidth value={i18n.resolvedLanguage} onChange={(e) => i18n.changeLanguage(e.target.value)}>
          {LANGUAGES.map((lang) => (
            <MenuItem key={lang.code} value={lang.code}>
              <Stack direction="row" alignItems="center" gap={1}>
                <Box
                  sx={{
                    minWidth: "36px",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-around",
                  }}
                >
                  <LanguageFlag code={lang.flagCode} height="32" />
                </Box>
                {lang.name}
              </Stack>
            </MenuItem>
          ))}
        </Select>
      </SettingsEntry>

      <Divider sx={{ mt: 2, mb: 1 }} />

      <SettingsEntry note={t("golden_changes.note")}>
        <Controller
          name="alwaysShowGoldenChanges"
          control={form.control}
          render={({ field }) => (
            <FormControlLabel
              checked={field.value}
              onChange={(e) => field.onChange(e.target.checked)}
              control={<Checkbox />}
              label={t("golden_changes.label")}
            />
          )}
        />
      </SettingsEntry>

      {false && (
        <SettingsEntry note={t("old_tier_names.note")}>
          <Controller
            name="showOldTierNames"
            control={form.control}
            render={({ field }) => (
              <FormControlLabel
                checked={field.value}
                onChange={(e) => field.onChange(e.target.checked)}
                control={<Checkbox />}
                label={t("old_tier_names.label")}
              />
            )}
          />
        </SettingsEntry>
      )}

      <SettingsEntry note={t("show_fractional_tiers.note")}>
        <Controller
          name="showFractionalTiers"
          control={form.control}
          render={({ field }) => (
            <FormControlLabel
              checked={field.value}
              onChange={(e) => field.onChange(e.target.checked)}
              control={<Checkbox />}
              label={t("show_fractional_tiers.label")}
            />
          )}
        />
      </SettingsEntry>

      <SettingsEntry note={t("show_rejected_submissions.note")}>
        <Controller
          name="showRejectedSubmissions"
          control={form.control}
          render={({ field }) => (
            <FormControlLabel
              checked={field.value}
              onChange={(e) => field.onChange(e.target.checked)}
              control={<Checkbox />}
              label={t("show_rejected_submissions.label")}
            />
          )}
        />
      </SettingsEntry>

      <SettingsEntry note={t("show_pending_submissions.note")}>
        <Controller
          name="showPendingSubmissions"
          control={form.control}
          render={({ field }) => (
            <FormControlLabel
              checked={field.value}
              onChange={(e) => field.onChange(e.target.checked)}
              control={<Checkbox />}
              label={t("show_pending_submissions.label")}
            />
          )}
        />
      </SettingsEntry>

      <SettingsEntry note={t("show_median_time_taken.note")}>
        <Controller
          name="showMedianTimeTaken"
          control={form.control}
          render={({ field }) => (
            <FormControlLabel
              checked={field.value}
              onChange={(e) => field.onChange(e.target.checked)}
              control={<Checkbox />}
              label={t("show_median_time_taken.label")}
            />
          )}
        />
      </SettingsEntry>

      <SettingsEntry note={t("always_show_outvoted_tags.note")}>
        <Controller
          name="alwaysShowOutvotedTags"
          control={form.control}
          render={({ field }) => (
            <FormControlLabel
              checked={field.value}
              onChange={(e) => field.onChange(e.target.checked)}
              control={<Checkbox />}
              label={t("always_show_outvoted_tags.label")}
            />
          )}
        />
      </SettingsEntry>

      <SettingsEntry note={t("enable_search_history.note")}>
        <Controller
          name="enableSearchHistory"
          control={form.control}
          render={({ field }) => (
            <FormControlLabel
              checked={field.value}
              onChange={(e) => field.onChange(e.target.checked)}
              control={<Checkbox />}
              label={t("enable_search_history.label")}
            />
          )}
        />
      </SettingsEntry>

      {isAprilFools && (
        <Button
          fullWidth
          variant="contained"
          onClick={() => {
            document.body.style.animation = "spin 3s ease-in-out infinite";
            setTimeout(() => {
              document.body.style.animation = "";
            }, 3000);
          }}
        >
          Rotate Site
        </Button>
      )}
      <Footnote />
    </form>
  );
}

const testBackgrounds = [
  {
    name: "Crystal Garden",
    file: "cg.png",
  },
  {
    name: "Farewell Golden",
    file: "fwg.jpg",
  },
  {
    name: "9D-2",
    file: "9d-2.png",
  },
  {
    name: "EHS-1",
    file: "ehs.jpg",
  },
  {
    name: "EHS-2",
    file: "ehs-2.jpg",
  },
  {
    name: "9D Cloud Room",
    file: "9d-cloom.png",
  },
  {
    name: "9D FGFG",
    file: "9d-fgfg.png",
  },
  {
    name: "9D Moonberry",
    file: "9d-mb.png",
  },
  {
    name: "Frank",
    file: "frank.png",
  },
  {
    name: "Frank 2",
    file: "frank-2.png",
  },
  {
    name: "Frank Wide",
    file: "frank-3.png",
  },
  {
    name: "Terry",
    file: "terry.png",
  },
  {
    name: "Banana Mountain",
    file: "banana.jpg",
  },
  {
    name: "Zenith's Descent",
    file: "zescent.png",
  },
];
const backgroundsDark = [
  {
    name: "DMR",
    file: "dmr.jpg",
  },
  {
    name: "Void B-Side",
    file: "void-b.jpg",
  },
  {
    name: "Venus",
    file: "venus.jpg",
  },
  {
    name: "3L",
    file: "3l.jpg",
  },
  {
    name: "Glyph",
    file: "glyph.jpg",
  },
  {
    name: "Pumber",
    file: "pumber.jpg",
  },
  {
    name: "7D",
    file: "7d.jpg",
  },
  {
    name: "EHS-1",
    file: "ehs.jpg",
  },
  {
    name: "EHS-2",
    file: "ehs-2.jpg",
  },
  {
    name: "9BB",
    file: "9d.jpg",
  },
  {
    name: "Waterbear Mountain",
    file: "wountain.jpg",
  },
  {
    name: "SJ AHS",
    file: "ahs.png",
  },
  {
    name: "CG Dark",
    file: "cg-dark.png",
  },
];
export function AppSettingsVisualForm() {
  const { t } = useTranslation(undefined, { keyPrefix: "app_settings.tabs.visual" });
  const { t: t_b } = useTranslation(undefined, { keyPrefix: "app_settings.tabs.visual.background" });
  const { settings, setSettings } = useAppSettings();

  const form = useForm({
    defaultValues: settings.visual,
  });
  const doSubmit = (data) => {
    setSettings({
      ...settings,
      visual: {
        ...data,
      },
    });
  };

  useEffect(() => {
    const subscription = form.watch(form.handleSubmit(doSubmit));
    return () => subscription.unsubscribe();
  }, [form.handleSubmit, form.watch]);

  return (
    <form>
      <Typography variant="h5">{t("name_colors.label")}</Typography>
      <SettingsEntry>
        <Controller
          name="playerNames.showColors"
          control={form.control}
          render={({ field }) => (
            <FormControlLabel
              checked={field.value}
              onChange={(e) => field.onChange(e.target.checked)}
              control={<Checkbox />}
              label={t("name_colors.show")}
            />
          )}
        />
      </SettingsEntry>
      <SettingsEntry>
        <Controller
          name="playerNames.preferSingleOverGradientColor"
          control={form.control}
          render={({ field }) => (
            <FormControlLabel
              checked={field.value}
              onChange={(e) => field.onChange(e.target.checked)}
              control={<Checkbox />}
              label={t("name_colors.prefer_solid_color")}
            />
          )}
        />
      </SettingsEntry>
      <SettingsEntry>
        <Controller
          name="playerNames.showOutline"
          control={form.control}
          render={({ field }) => (
            <FormControlLabel
              checked={field.value}
              onChange={(e) => field.onChange(e.target.checked)}
              control={<Checkbox />}
              label={t("name_colors.show_outline")}
            />
          )}
        />
      </SettingsEntry>

      <Divider sx={{ my: 2 }} />

      <Typography variant="h5">{t_b("label")}</Typography>
      <SettingsEntry title={t_b("blur.label")} tooltip={t_b("blur.tooltip")}>
        <Controller
          name="background.blur"
          control={form.control}
          render={({ field }) => (
            <Slider
              value={field.value}
              onChange={(e, v) => field.onChange(v)}
              min={0}
              max={50}
              step={1}
              marks
              valueLabelDisplay="auto"
              valueLabelFormat={(v) => `${v}px`}
            />
          )}
        />
      </SettingsEntry>

      <SettingsEntry title={t_b("label")}>
        <Controller
          name="background.dark"
          control={form.control}
          render={({ field }) => (
            <TextField
              select
              fullWidth
              value={field.value}
              onChange={field.onChange}
              SelectProps={{
                MenuProps: { disableScrollLock: true },
              }}
            >
              <MenuItem value="">
                <em>{t_b("default")}</em>
              </MenuItem>
              {backgroundsDark.map((bg) => (
                <MenuItem key={bg.file} value={bg.file}>
                  {bg.name}
                </MenuItem>
              ))}
              <Divider />
              {testBackgrounds.map((bg) => (
                <MenuItem key={bg.file} value={bg.file}>
                  {bg.name}
                </MenuItem>
              ))}
            </TextField>
          )}
        />
      </SettingsEntry>
      <SettingsEntry title={t_b("custom.label")} tooltip={t_b("custom.tooltip")}>
        <TextField
          fullWidth
          {...form.register("background.darkCustom")}
          placeholder={t_b("custom.placeholder")}
        />
      </SettingsEntry>

      <Footnote />
    </form>
  );
}

function AppSettingsDifficultyColorsForm() {
  const { t } = useTranslation(undefined, { keyPrefix: "app_settings.tabs.difficulty_colors" });
  const { settings, setSettings } = useAppSettings();
  const [render, setRender] = useState(false);
  const [hasExported, setHasExported] = useState(false);

  const form = useForm({
    defaultValues: settings.visual,
  });
  const doSubmit = (data) => {
    setSettings({
      ...settings,
      visual: {
        ...data,
      },
    });
  };

  useEffect(() => {
    const subscription = form.watch(form.handleSubmit(doSubmit));
    return () => subscription.unsubscribe();
  }, [form.handleSubmit, form.watch]);

  useEffect(() => {
    setTimeout(() => setRender(true), 300);
  }, []);

  const restorePreset = (index) => {
    const preset = COLOR_PRESETS[index];
    form.setValue("difficultyColors", preset.colors);
  };

  const exportToClipboard = () => {
    const copy = JSON.stringify(settings.visual.difficultyColors);
    navigator.clipboard.writeText(copy);
    setHasExported(true);
    setTimeout(() => setHasExported(false), 3000);
  };
  const importFromClipboard = () => {
    navigator.clipboard.readText().then((text) => {
      try {
        const data = JSON.parse(text);
        form.setValue("difficultyColors", data);
      } catch (e) {
        console.error(e);
      }
    });
  };

  if (!render) return <LoadingSpinner />;

  return (
    <form>
      {getDifficultiesSorted().map((diff) => {
        let name = diff.name;
        return (
          <Grid container rowSpacing={1} columnSpacing={2} key={diff.id} sx={{ mt: 0 }}>
            <Grid item xs={12} md={2} display="flex" alignItems="center" justifyContent="space-around">
              <Stack direction="column" alignItems="center" justifyContent="center" gap={0}>
                <Stack direction="row" alignItems="center" gap={0.5}>
                  <Typography variant="body1">{name}</Typography>
                  <DownloadDifficultyChipButton id={diff.id} />
                </Stack>
                {settings.general.showOldTierNames && false && (
                  <Typography
                    variant="body2"
                    color={(t) => t.palette.text.secondary}
                    sx={{ fontSize: ".7em" }}
                  >
                    ({diff.old_name})
                  </Typography>
                )}
              </Stack>
            </Grid>
            <Grid item xs={12} md={10}>
              <Controller
                name={`difficultyColors.${diff.id}`}
                control={form.control}
                render={({ field }) => (
                  <SettingsColorPicker id={diff.id} value={field.value} onChange={field.onChange} />
                )}
              />
            </Grid>
          </Grid>
        );
      })}
      <Stack direction="row" gap={2} alignItems="center" sx={{ mt: 2 }}>
        <Typography variant="body1">{t("presets.label")}</Typography>
        {COLOR_PRESETS.map((preset, index) => (
          <Button
            key={index}
            variant="outlined"
            onClick={() => restorePreset(index)}
            disabled={preset.disabled}
          >
            {preset.name}
          </Button>
        ))}
      </Stack>
      <Divider sx={{ my: 2 }} />
      <Stack direction="row" gap={2} alignItems="center" sx={{ mt: 2 }}>
        <Typography variant="body1">{t("export.label")}</Typography>
        <Button
          variant="outlined"
          onClick={exportToClipboard}
          color={hasExported ? "success" : "primary"}
          startIcon={hasExported ? <FontAwesomeIcon icon={faCheck} size="sm" /> : undefined}
        >
          {t(hasExported ? "export.export_success" : "export.export")}
        </Button>
        <Button variant="outlined" onClick={importFromClipboard}>
          {t("export.import")}
        </Button>
      </Stack>
    </form>
  );
}

function DownloadDifficultyChipButton({ id }) {
  const { t } = useTranslation(undefined, { keyPrefix: "app_settings.tabs.difficulty_colors" });
  const { settings } = useAppSettings();
  const theme = useTheme();

  const name = getDifficultyChipName(settings, id);
  const label = t("download_png", { name });

  const download = () => {
    const colors = getNewDifficultyColors(settings, id);
    downloadChipImage(name, colors.color, colors.contrast_color, theme.typography.fontFamily);
  };

  return (
    <Tooltip title={label} placement="top" arrow>
      <IconButton
        size="small"
        aria-label={label}
        onClick={download}
        sx={{ p: 0.5, fontSize: "0.8em", color: "text.secondary" }}
      >
        <FontAwesomeIcon icon={faDownload} />
      </IconButton>
    </Tooltip>
  );
}

function SettingsColorPicker({ id, value, onChange }) {
  const { settings } = useAppSettings();
  const difficultyColors = getNewDifficultyColors(settings, id);

  return (
    <MuiColorInput
      format="hex"
      value={value === "" ? difficultyColors.color : value}
      fullWidth
      onChange={(color, colors) => onChange(colors.hex)}
      isAlphaHidden
      sx={{
        borderRadius: "4px",
        boxShadow: value !== "" ? "0 0 0 2px #ffff8e" : "none",
      }}
    />
  );
}

export function AppSettingsDevForm() {
  const { t } = useTranslation(undefined, { keyPrefix: "app_settings.tabs.dev" });
  const { settings, setSettings } = useAppSettings();

  const form = useForm({
    defaultValues: {
      ...settings.dev,
      roleOverride: settings.dev.roleOverride === null ? -1 : settings.dev.roleOverride,
    },
  });
  const doSubmit = (data) => {
    let roleOverride = data.roleOverride === -1 ? null : data.roleOverride;
    setSettings({
      ...settings,
      dev: {
        ...data,
        roleOverride,
      },
    });
  };

  useEffect(() => {
    const subscription = form.watch(form.handleSubmit(doSubmit));
    return () => subscription.unsubscribe();
  }, [form.handleSubmit, form.watch]);

  const ROLE_OVERRIDES = [
    { value: ROLES.USER, name: "User" },
    { value: ROLES.NEWS_WRITER, name: "News Writer" },
    { value: ROLES.HELPER, name: "Helper" },
    { value: ROLES.VERIFIER, name: "Verifier" },
    { value: ROLES.ADMIN, name: "Admin" },
  ];

  return (
    <form>
      <SettingsEntry note={t("role_override.note")} title={t("role_override.label")}>
        <Controller
          name="roleOverride"
          control={form.control}
          render={({ field }) => (
            <Select fullWidth value={field.value} onChange={field.onChange}>
              <MenuItem key={-1} value={-1}>
                <em>None</em>
              </MenuItem>
              {ROLE_OVERRIDES.map((role) => (
                <MenuItem key={role.value} value={role.value}>
                  {role.name}
                </MenuItem>
              ))}
            </Select>
          )}
        />
      </SettingsEntry>
      <SettingsEntry note={t("account_override.note")} title={t("account_override.label")}>
        <DevAccountOverrideSelect />
      </SettingsEntry>
      <Footnote />
    </form>
  );
}

function DevAccountOverrideSelect() {
  const { t } = useTranslation(undefined, { keyPrefix: "app_settings.tabs.dev.account_override" });
  const auth = useAuth();
  const query = useGetDevAccountOverride({ enabled: auth.isLoggedIn, onError: () => {} });

  if (!auth.isLoggedIn) {
    return <Typography color="text.secondary">{t("not_logged_in")}</Typography>;
  } else if (query.isLoading) {
    return <LoadingSpinner />;
  } else if (query.isError) {
    return <Typography color="error">{getErrorMessage(query.error)}</Typography>;
  }

  const { accounts, override_account_id } = query.data.data;
  const selected = accounts.find((account) => account.id === override_account_id) ?? null;

  const onChange = (_, account) => {
    setDevAccountOverride(account?.id ?? null);
    window.location.reload();
  };

  return (
    <AccountSelect
      fullWidth
      accounts={accounts}
      value={selected}
      onChange={onChange}
      placeholder={t("placeholder")}
      filterOptions={DEV_ACCOUNT_FILTER}
    />
  );
}

export function SettingsEntry({
  title = "",
  tooltip,
  note,
  children,
  shiftNote = false,
  titleWidth = 3,
  justifyTitle = "flex-start",
  sx = {},
}) {
  const contentWidth = 12 - titleWidth;
  return (
    <Grid container columnSpacing={2} sx={{ mb: 1, ...sx }}>
      <Grid item xs={12} md={titleWidth} display="flex" alignItems="center" justifyContent={justifyTitle}>
        {tooltip === undefined ? (
          <Typography>{title}</Typography>
        ) : (
          <Tooltip title={tooltip}>
            <Typography>
              {title} <FontAwesomeIcon icon={faInfoCircle} fontSize="1em" />
            </Typography>
          </Tooltip>
        )}
      </Grid>
      <Grid item xs={12} md={contentWidth} display="flex" alignItems="center">
        {children}
      </Grid>
      {note && (title === "" || shiftNote) && <Grid item xs={12} md={titleWidth} />}
      {note && (
        <Grid item xs={12} md={title === "" || shiftNote ? contentWidth : 12}>
          <Typography variant="body2" color={(t) => t.palette.text.secondary} sx={{ mb: 1 }}>
            {note}
          </Typography>
        </Grid>
      )}
    </Grid>
  );
}

function Footnote({}) {
  const { t } = useTranslation(undefined, { keyPrefix: "app_settings" });
  return (
    <>
      <Divider sx={{ my: 2 }} />
      <Typography variant="body2">
        <FontAwesomeIcon icon={faInfoCircle} /> {t("footnote")}
      </Typography>
    </>
  );
}

function downloadChipImage(name, color, textColor, fontFamily) {
  const { height, paddingX, fontSize, scale } = CHIP_IMAGE;
  const font = `${fontSize}px ${fontFamily}`;
  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d");

  ctx.font = font;
  const width = Math.ceil(ctx.measureText(name).width + paddingX * 2);
  canvas.width = width * scale;
  canvas.height = height * scale;

  ctx.scale(scale, scale);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(height / 2, height / 2, height / 2, Math.PI / 2, Math.PI * 1.5);
  ctx.arc(width - height / 2, height / 2, height / 2, Math.PI * 1.5, Math.PI / 2);
  ctx.fill();

  ctx.font = font;
  ctx.fillStyle = textColor;
  ctx.textAlign = "center";
  const metrics = ctx.measureText(name);
  const baseline = (height + metrics.fontBoundingBoxAscent - metrics.fontBoundingBoxDescent) / 2;
  ctx.fillText(name, width / 2, baseline);

  const link = document.createElement("a");
  link.href = canvas.toDataURL("image/png");
  link.download = `${name.toLowerCase().replace(/\s+/g, "-")}.png`;
  link.click();
}
