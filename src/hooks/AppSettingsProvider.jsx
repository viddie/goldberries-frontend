import { createContext, useContext, useEffect } from "react";
import { useLocalStorage } from "@uidotdev/usehooks";

const AppSettingsContext = createContext();

export const getDefaultSettings = () => {
  return {
    general: {
      //language: "en",
      alwaysShowGoldenChanges: false,
      showOldTierNames: false,
      showFractionalTiers: true,
      showRejectedSubmissions: true,
      showPendingSubmissions: true,
      showMedianTimeTaken: true,
      alwaysShowOutvotedTags: false,
      enableSearchHistory: true,
      settingsVersion: 2,
    },
    visual: {
      darkmode: true,
      topGoldenList: {
        darkenTierColors: 55,
      },
      background: {
        dark: "", //Indicates default, solid color background. Otherwise this is the image name
        darkCustom: "",
        blur: 5,
      },
      playerNames: {
        showColors: true,
        preferSingleOverGradientColor: false,
        showOutline: true,
      },
      difficultyColors: {
        26: "",
        25: "",
        24: "",
        2: "",
        3: "",
        23: "",
        4: "",
        5: "",
        6: "",
        7: "",
        8: "",
        9: "",
        10: "",
        11: "",
        12: "",
        14: "",
        15: "",
        16: "",
        17: "",
        22: "",
        18: "",
        21: "",
        20: "",
        19: "",
      },
    },
    dev: {
      roleOverride: null,
    },
  };
};

export function AppSettingsProvider({ children }) {
  const [settings, setSettings] = useLocalStorage("app_settings", getDefaultSettings());

  const checkSettingsVersion = (defaultSettings, settings) => {
    let hadChange = false;
    if (
      settings.general.settingsVersion === undefined ||
      settings.general.settingsVersion < defaultSettings.general.settingsVersion
    ) {
      fixSettings(settings, defaultSettings);
      hadChange = true;
    }
    return hadChange;
  };

  useEffect(() => {
    const defaultSettings = getDefaultSettings();
    const settingsVersionChanged = checkSettingsVersion(defaultSettings, settings);
    const settingsChanged = deepCompareObjects(defaultSettings, settings);
    if (settingsVersionChanged || settingsChanged) {
      setSettings({ ...settings });
    }
  }, []);

  return (
    <AppSettingsContext.Provider
      value={{
        settings,
        setSettings,
      }}
    >
      {children}
    </AppSettingsContext.Provider>
  );
}

export function useAppSettings() {
  return useContext(AppSettingsContext);
}

export const COLOR_PRESETS = [
  {
    name: "Default",
    disabled: false,
    colors: {
      26: "",
      25: "",
      24: "",
      2: "",
      3: "",
      23: "",
      4: "",
      5: "",
      6: "",
      7: "",
      8: "",
      9: "",
      10: "",
      11: "",
      12: "",
      14: "",
      15: "",
      16: "",
      17: "",
      22: "",
      18: "",
      21: "",
      20: "",
      19: "",
    },
  },
  {
    name: "Alternate Colors",
    disabled: false,
    colors: {
      26: "",
      25: "",
      24: "#ff76cc",
      2: "#ff97d8",
      3: "#fcb5e0",
      23: "#ff99b2",
      4: "#ff7b67",
      5: "#ff9989",
      6: "#fcb6ab",
      7: "#ffc874",
      8: "#ffd595",
      9: "#f8dcb2",
      10: "#ffec87",
      11: "#ffebb0",
      12: "#fbf3cf",
      14: "#b0ff78",
      15: "#85e191",
      16: "#8fdeff",
      17: "#96a6ff",
      22: "#ccd4ff",
      18: "#e5e9ff",
      21: "#ffffff",
      19: "#aaaaaa",
      20: "#c6c6c6",
    },
  },
  {
    name: "Protanopia",
    disabled: true,
    colors: {
      26: "",
      25: "",
      24: "",
      2: "",
      3: "",
      23: "",
      4: "",
      5: "",
      6: "",
      7: "",
      8: "",
      9: "",
      10: "",
      11: "",
      12: "",
      14: "",
      15: "",
      16: "",
      17: "",
      22: "",
      18: "",
      21: "",
      20: "",
      19: "",
    },
  },
  {
    name: "Deuteranopia",
    disabled: true,
    colors: {
      26: "",
      25: "",
      24: "",
      2: "",
      3: "",
      23: "",
      4: "",
      5: "",
      6: "",
      7: "",
      8: "",
      9: "",
      10: "",
      11: "",
      12: "",
      14: "",
      15: "",
      16: "",
      17: "",
      22: "",
      18: "",
      21: "",
      20: "",
      19: "",
    },
  },
  {
    name: "Triatanopia",
    disabled: true,
    colors: {
      26: "",
      25: "",
      24: "",
      2: "",
      3: "",
      23: "",
      4: "",
      5: "",
      6: "",
      7: "",
      8: "",
      9: "",
      10: "",
      11: "",
      12: "",
      14: "",
      15: "",
      16: "",
      17: "",
      22: "",
      18: "",
      21: "",
      20: "",
      19: "",
    },
  },
];

//Use this function to fix settings issues when a new version is released
function fixSettings(settings, defaultSettings) {
  if (settings.general.showMedianTimeTaken === undefined && settings.general.showAverageTimeTaken !== undefined) {
    settings.general.showMedianTimeTaken = settings.general.showAverageTimeTaken;
    delete settings.general.showAverageTimeTaken;
  }

  // Update version to current
  settings.general.settingsVersion = defaultSettings.general.settingsVersion;
}

export const deepCompareObjects = (defaultObj, obj) => {
  let hadChange = false;
  for (const key in defaultObj) {
    if (typeof defaultObj[key] === "object") {
      if (obj[key] === undefined) {
        obj[key] = defaultObj[key];
        hadChange = true;
      }
      if (deepCompareObjects(defaultObj[key], obj[key])) {
        hadChange = true;
      }
    } else if (obj[key] === undefined) {
      obj[key] = defaultObj[key];
      hadChange = true;
    }
  }

  return hadChange;
};
