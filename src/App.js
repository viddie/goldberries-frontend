import { Outlet } from "react-router";
import {
  Link,
  Navigate,
  RouterProvider,
  createBrowserRouter,
  useLocation,
  useNavigate,
} from "react-router-dom";
import "./App.css";
import axios from "axios";
import { QueryClient, QueryClientProvider } from "react-query";
import { ReactQueryDevtools } from "react-query/devtools";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { useTheme } from "@emotion/react";
import "@fontsource/roboto/300.css";
import "@fontsource/roboto/400.css";
import "@fontsource/roboto/500.css";
import "@fontsource/roboto/700.css";
import {
  faBalanceScale,
  faBan,
  faBars,
  faBook,
  faBug,
  faChartBar,
  faCheckToSlot,
  faChevronDown,
  faChevronLeft,
  faCircleQuestion,
  faCog,
  faCogs,
  faDatabase,
  faEdit,
  faEllipsis,
  faFileUpload,
  faHammer,
  faHome,
  faInbox,
  faMailBulk,
  faMap,
  faNewspaper,
  faNoteSticky,
  faPlayCircle,
  faPlus,
  faQuestion,
  faRibbon,
  faScrewdriverWrench,
  faTags,
  faCompass,
  faWifi,
  faSearch,
  faServer,
  faSignIn,
  faSignOut,
  faSpellCheck,
  faSquarePollHorizontal,
  faTable,
  faUser,
  faUserAlt,
  faUserEdit,
  faUserNinja,
} from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  AppBar,
  Box,
  Button,
  Collapse,
  CssBaseline,
  Dialog,
  Divider,
  Drawer,
  IconButton,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  MenuItem,
  Stack,
  ThemeProvider,
  Toolbar,
  Tooltip,
  Typography,
  createTheme,
} from "@mui/material";
import { LocalizationProvider } from "@mui/x-date-pickers";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import "dayjs/locale/en-gb";
import PopupState, { bindHover, bindMenu } from "material-ui-popup-state";
import HoverMenu from "material-ui-popup-state/HoverMenu";
import { createRef, useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";

import { API_URL, CURRENT_VERSION } from "./util/constants";
import { PageLogs } from "./pages/manage/Logs";
import { PagePostOAuthLogin } from "./pages/PostOAuthLogin";
import { PageForgotPassword, PageLogin, PageRegister, PageVerifyEmail } from "./pages/Login";
import { Page403, Page404, PageNoPlayerClaimed } from "./pages/ErrorPages";
import { AuthProvider, useAuth } from "./hooks/AuthProvider";
import { PageIndex } from "./pages/Index";
import { ProfileSettingsAlert } from "./components/AlertBanner";
import { ErrorBoundary } from "./components/ErrorBoundary";
import { GlobalNoticesIcon } from "./components/GlobalNotices";
import { DevAccountOverrideIndicator } from "./components/DevAccountOverrideIndicator";
import { MemoWebsiteIcon, ObjectiveIcon } from "./components/goldberries";
import { AppSettingsProvider, useAppSettings } from "./hooks/AppSettingsProvider";
import { getQueryData, useGetStatsVerifierTools } from "./hooks/useApi";
import { useKeyboardShortcut } from "./hooks/useKeyboardShortcut";
import { PageAccount } from "./pages/Account";
import { ApiDocPage } from "./pages/ApiDoc";
import { PageAppSettings } from "./pages/AppSettings";
import { PageCampaign } from "./pages/Campaign";
import { PageChallenge } from "./pages/Challenge";
import { PageClaimPlayer } from "./pages/ClaimPlayer";
import { PageAuthApplication } from "./pages/AuthApplication";
import { PageCompareChallenges } from "./pages/CompareChallenges";
import { PageCredits } from "./pages/Credits";
import { PageFAQ } from "./pages/FAQ";
import { PageGoldenList } from "./pages/GoldenList";
import { PageDiscovery } from "./pages/Discovery";
import { LegalNoticePage } from "./pages/LegalNotice";
import { PageMap } from "./pages/Map";
import { PageMonthlyRecap } from "./pages/MonthlyRecap";
import { PageMyUntaggedChallenges } from "./pages/MyUntaggedChallenges";
import { PagePlayer } from "./pages/Player";
import { PagePostList } from "./pages/Post";
import { PageRejectedChallenges } from "./pages/RejectedChallenges";
import { PageSummerStampRalley } from "./pages/SummerStampRalley";
import { PageReport } from "./pages/Report";
import { PageRules } from "./pages/Rules";
import { PageSearch } from "./pages/Search";
import { PageServerCosts } from "./pages/ServerCosts";
import { PageStats } from "./pages/Stats";
import { PageSubmission } from "./pages/Submission";
import { PageSubmit } from "./pages/Submit";
import { PageSuggestions } from "./pages/Suggestions";
import { PageTest } from "./pages/Test";
import { PageManageAccounts } from "./pages/manage/Accounts";
import { PageManageBadges } from "./pages/manage/Badges";
import { PageManageTags } from "./pages/manage/Tags";
import { PageManageChallenges } from "./pages/manage/Challenges";
import { PageFileUpload } from "./pages/manage/FileUpload";
import { PageManagePosts } from "./pages/manage/Posts";
import { PageManageSearchAbbreviations } from "./pages/manage/SearchAbbreviations";
import { PageManageServerSettings } from "./pages/manage/ServerSettings";
import { PageManageActions } from "./pages/manage/Actions";
import { PageSubmissionQueue } from "./pages/manage/SubmissionQueue";
import { PageTrafficAnalytics } from "./pages/manage/TrafficAnalytics";
import { getNavigatorLanguage, getPlayerNameColorStyle } from "./util/data_util";
import { PageAuthor } from "./pages/Author";
import { PageTopGoldenList } from "./pages/TopGoldenList";
import { PageMapViewer } from "./pages/MapViewer";
import { PageOnline } from "./pages/Online";
import { PageYearlyRecap } from "./pages/YearlyRecap";
import { getFeaturedCampaignsNavEntries } from "./util/other_data";

axios.defaults.withCredentials = true;
axios.defaults.baseURL = API_URL;

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 5, // 5 minutes
      refetchOnWindowFocus: false,
      retry: false,
    },
  },
});

const router = createBrowserRouter([
  {
    element: (
      <ThemeWrapper>
        <AuthWrapper>
          <DateLibraryWrapper>
            <Layout />
          </DateLibraryWrapper>
        </AuthWrapper>
      </ThemeWrapper>
    ),
    children: [
      { index: true, element: <PageIndex /> },
      {
        path: "manage",
        children: [
          {
            path: "logs",
            element: (
              <ProtectedRoute needsVerifier redirect="manage/logs">
                <PageLogs />
              </ProtectedRoute>
            ),
          },
          {
            path: "submission-queue/:submission?",
            element: (
              <ProtectedRoute needsHelper redirect="manage/submission-queue">
                <PageSubmissionQueue />
              </ProtectedRoute>
            ),
          },
          {
            path: "challenges",
            element: (
              <ProtectedRoute needsHelper redirect="manage/challenges">
                <PageManageChallenges />
              </ProtectedRoute>
            ),
          },
          {
            path: "accounts/:tab?",
            element: (
              <ProtectedRoute needsVerifier redirect="manage/accounts">
                <PageManageAccounts />
              </ProtectedRoute>
            ),
          },
          {
            path: "server-settings",
            element: (
              <ProtectedRoute needsAdmin redirect="manage/server-settings">
                <PageManageServerSettings />
              </ProtectedRoute>
            ),
          },
          {
            path: "actions",
            element: (
              <ProtectedRoute needsHelper redirect="manage/actions">
                <PageManageActions />
              </ProtectedRoute>
            ),
          },
          {
            path: "traffic/:tab?",
            element: (
              <ProtectedRoute needsAdmin redirect="manage/traffic">
                <PageTrafficAnalytics />
              </ProtectedRoute>
            ),
          },
          {
            path: "file-upload",
            element: (
              <ProtectedRoute needsNewsWriter redirect="manage/file-upload">
                <PageFileUpload />
              </ProtectedRoute>
            ),
          },
          {
            path: "posts/:id?",
            element: (
              <ProtectedRoute needsNewsWriter redirect="manage/posts">
                <PageManagePosts />
              </ProtectedRoute>
            ),
          },
          {
            path: "badges",
            element: (
              <ProtectedRoute needsVerifier redirect="manage/badges">
                <PageManageBadges />
              </ProtectedRoute>
            ),
          },
          {
            path: "tags",
            element: (
              <ProtectedRoute needsHelper redirect="manage/tags">
                <PageManageTags />
              </ProtectedRoute>
            ),
          },
          {
            path: "search-abbreviations",
            element: (
              <ProtectedRoute needsHelper redirect="manage/search-abbreviations">
                <PageManageSearchAbbreviations />
              </ProtectedRoute>
            ),
          },
        ],
      },

      { path: "login/:redirect?", element: <PageLogin /> },
      { path: "register/:error?", element: <PageRegister /> },
      { path: "verify-email/:verify", element: <PageVerifyEmail /> },
      { path: "forgot-password/:token?", element: <PageForgotPassword /> },
      { path: "post-oauth/:redirect?", element: <PagePostOAuthLogin /> },

      {
        path: "my-account/:tab?",
        element: (
          <ProtectedRoute redirect="my-account">
            <PageAccount />
          </ProtectedRoute>
        ),
      },
      {
        path: "claim-player",
        element: (
          <ProtectedRoute redirect="claim-player">
            <PageClaimPlayer />
          </ProtectedRoute>
        ),
      },
      {
        path: "auth-application",
        element: (
          <ProtectedRoute needsPlayerClaimed redirect="auth-application">
            <PageAuthApplication />
          </ProtectedRoute>
        ),
      },
      {
        path: "my-untagged-challenges",
        element: (
          <ProtectedRoute needsPlayerClaimed redirect="my-untagged-challenges">
            <PageMyUntaggedChallenges />
          </ProtectedRoute>
        ),
      },
      {
        path: "submit/:tab?/:challengeId?",
        element: (
          <ProtectedRoute needsPlayerClaimed redirect="submit">
            <PageSubmit />
          </ProtectedRoute>
        ),
      },

      { path: "top-golden-list/:type?/:id?", element: <PageTopGoldenList /> },
      { path: "campaign-list/:type?", element: <PageGoldenList /> },
      { path: "discovery", element: <PageDiscovery /> },

      { path: "rejected-challenges", element: <PageRejectedChallenges /> },

      { path: "event/summer-stamp-rally/:playerId", element: <PageSummerStampRalley /> },

      { path: "player/:id/:tab?", element: <PagePlayer /> },
      { path: "submission/:id", element: <PageSubmission /> },
      { path: "challenge/:id", element: <PageChallenge /> },
      { path: "compare-challenges/:id_a?/:id_b?", element: <PageCompareChallenges /> },
      { path: "map/:id/*", element: <PageMap /> },
      { path: "campaign/:id/:tab?", element: <PageCampaign /> },
      { path: "author/:name", element: <PageAuthor /> },

      { path: "online", element: <PageOnline /> },

      { path: "search/:q?", element: <PageSearch /> },
      { path: "suggestions/:id?", element: <PageSuggestions /> },
      { path: "monthly-recap/:month?", element: <PageMonthlyRecap /> },
      { path: "wrapped/:playerId?/:year?", element: <PageYearlyRecap /> },
      { path: "stats/:tab?/:subtab?", element: <PageStats /> },

      { path: "rules", element: <PageRules /> },
      { path: "faq/:entry?", element: <PageFAQ /> },

      { path: "settings/:tab?", element: <PageAppSettings /> },

      { path: "server-costs/:status?", element: <PageServerCosts /> },
      { path: "api-docs", element: <ApiDocPage /> },
      { path: "legal-notice", element: <LegalNoticePage /> },
      { path: "report/:topic?/:subtopic?", element: <PageReport /> },
      { path: "credits", element: <PageCredits /> },

      { path: "test/:tab?", element: <PageTest /> },

      { path: "news/:id?", element: <PagePostList type="news" /> },
      { path: "changelog/:id?", element: <PagePostList type="changelog" /> },

      { path: "map-viewer/:gbUrlPath?/:binPath?/:roomName?", element: <PageMapViewer /> },

      //Catch all
      { path: "*", element: <Page404 /> },
    ],
  },
]);

export const darkTheme = createTheme({
  palette: {
    mode: "dark",
    contrastThreshold: 4.5,
    links: {
      main: "#1e90ff",
    },
    background: {
      other: "rgba(0,0,0,0.5)",
      subtle: "rgba(0,0,0,0.2)",
      lightShade: "rgba(255,255,255,10%)",
      lightSubtle: "rgba(255,255,255,4%)",
      mobileDrawer: "#181818",
      paperContainer: "#1c1c1c",
    },
    tableDivider: "#515151",
    tableDividerStrong: "#515151",
    tableRowBorder: "rgba(81, 81, 81, 1)",
    box: {
      border: "#cccccc99",
      hover: "#333",
    },
    infoBox: "rgba(40, 40, 40, 0.77)",
    errorBackground: "rgba(40,0,0,0.5)",
    campaignPage: {
      sweepBackground: "rgba(255,191,0,0.1)",
      highlightBackground: "rgba(255,255,255,0.1)",
      sweepHightlightBackground: "rgba(255,191,0,0.2)",
      noProgressBackground: "rgba(255,255,255,7%)",
    },
    stats: {
      chartBackdrop: "rgba(0,0,0,25%)",
    },
    globalNotices: {
      background: "#333333",
    },
    code: {
      background: "#1f1f1f",
      border: "#333",
    },
    posts: {
      background: "#1e1e1e",
      backgroundHover: "#2e2e2e",
      shadowColor: "#888",
      imageOutline: "#b0b0b0",
    },
    tooltip: {
      background: "rgba(50, 50, 50, 1)",
    },
  },
  components: {
    MuiContainer: {
      styleOverrides: {
        root: {
          background: "rgba(0,0,0,0.5)",
          borderRadius: "10px",
        },
      },
    },
    MuiAccordion: {
      styleOverrides: {
        root: {
          // background: "none",
        },
      },
    },
    MuiListSubheader: {
      styleOverrides: {
        root: {
          background: "rgba(0,0,0,0)",
          // background: "#121212",
        },
      },
    },
  },
  breakpoints: {
    values: {
      xs: 0,
      sm: 600,
      md: 900,
      lg: 1200,
      xl: 1536,
      xxl: 1830,
    },
  },
});

export default function App() {
  return (
    <AppSettingsProvider>
      <QueryClientProvider client={queryClient}>
        <RouterProvider router={router}></RouterProvider>
        <ToastContainer position="bottom-right" closeOnClick />
        <ReactQueryDevtools initialIsOpen={false} />
      </QueryClientProvider>
    </AppSettingsProvider>
  );
}

export function ThemeWrapper({ children }) {
  return (
    <ThemeProvider theme={darkTheme}>
      {children}
      <CssBaseline />
    </ThemeProvider>
  );
}
export function AuthWrapper({ children }) {
  return <AuthProvider>{children}</AuthProvider>;
}
export function DateLibraryWrapper({ children }) {
  const adapterLocale = getNavigatorLanguage() === "en-US" ? "en" : "en-gb";
  return (
    <LocalizationProvider dateAdapter={AdapterDayjs} adapterLocale={adapterLocale}>
      {children}
    </LocalizationProvider>
  );
}

function ProtectedRoute({
  needsPlayerClaimed,
  needsNewsWriter,
  needsHelper,
  needsVerifier,
  needsAdmin,
  redirect,
  children,
}) {
  const auth = useAuth();
  const location = useLocation();
  if (auth.user === null) {
    return <Navigate to={"/login/" + encodeURIComponent(redirect + location.search)} replace />;
  }
  if (needsPlayerClaimed && !auth.hasPlayerClaimed) {
    return <PageNoPlayerClaimed />;
  }
  if (needsNewsWriter && !auth.hasNewsWriterPriv) {
    return <Page403 message="Only helpers can access this page!" />;
  }
  if (needsHelper && !auth.hasHelperPriv) {
    return <Page403 message="Only helpers can access this page!" />;
  }
  if (needsVerifier && !auth.hasVerifierPriv) {
    return <Page403 message="Only verifiers can access this page!" />;
  }
  if (needsAdmin && !auth.hasAdminPriv) {
    return <Page403 message="Only admins can access this page!" />;
  }
  return children;
}

export function Layout() {
  const { t } = useTranslation(undefined, { keyPrefix: "navigation" });
  const theme = useTheme();
  const { settings } = useAppSettings();
  const auth = useAuth();

  const searchOpenRef = createRef();
  const settingsOpenRef = createRef();

  const drawerWidth = 260;
  const menus = {
    home: {
      name: "Home",
      path: "/",
      icon: <FontAwesomeIcon icon={faHome} />,
    },
    lists: {
      name: t("top_golden_list"),
      path: "/top-golden-list",
      icon: (
        <ObjectiveIcon
          objective={{
            name: "Top Golden List",
            description: "Top Golden List",
            icon_url: "/icons/goldenberry-8x.png",
          }}
        />
      ),
    },
    discovery: {
      name: t("campaigns_menu.discovery"),
      path: "/discovery",
      icon: <FontAwesomeIcon icon={faCompass} />,
    },
    online: {
      name: t("online"),
      path: "/online",
      icon: <FontAwesomeIcon icon={faWifi} />,
    },
    campaigns: {
      name: t("campaigns_menu.name"),
      compactIcon: <FontAwesomeIcon icon={faBook} />,
      items: [
        {
          name: t("campaigns_menu.rejected_challenges"),
          path: "/rejected-challenges",
          icon: <FontAwesomeIcon icon={faBan} />,
        },
        { divider: true },
      ],
    },
    otherChallenges: {
      name: "Other Challenges",
      items: [
        { name: "Full Game Runs", path: "/full-game", icon: <FontAwesomeIcon icon={faHome} /> },
        { name: "Archieved List", path: "/archieve", icon: <FontAwesomeIcon icon={faHome} /> },
      ],
    },
    user: {
      name: auth.hasPlayerClaimed ? auth.user.player.name : t("player_menu.name"),
      icon: <FontAwesomeIcon icon={faUser} />,
      items: [
        {
          name: t("player_menu.claim_a_player"),
          path: "/claim-player",
          icon: <FontAwesomeIcon icon={faPlayCircle} />,
        },
        {
          name: t("player_menu.my_player_page"),
          path: auth.hasPlayerClaimed ? "/player/" + auth.user.player.id : "/my-player-page",
          icon: <FontAwesomeIcon icon={faUserAlt} />,
        },
        {
          name: t("player_menu.my_top_goldens"),
          path: auth.hasPlayerClaimed
            ? "/player/" + auth.user.player.id + "/top-golden-list"
            : "/my-top-goldens",
          icon: (
            <ObjectiveIcon
              objective={{
                name: "Personal Golden List",
                description: "Personal Golden List",
                icon_url: "/icons/goldenberry-8x.png",
              }}
            />
          ),
        },
        { name: t("player_menu.name"), path: "/my-account", icon: <FontAwesomeIcon icon={faCog} /> },
        { divider: true },
        {
          name: t("player_menu.logout"),
          action: () => {
            auth.logout();
          },
          icon: <FontAwesomeIcon icon={faSignOut} />,
        },
        {
          name: t("player_menu.app_version", { version: CURRENT_VERSION }),
          isText: true,
        },
      ],
    },
    submit: {
      name: t("submit"),
      path: "/submit",
      compactIcon: <FontAwesomeIcon icon={faPlus} />,
    },
    notUser: {
      name: t("login"),
      path: "/login",
      icon: <FontAwesomeIcon icon={faSignIn} />,
    },
    newsWriter: {
      name: t("internal_menu.name"),
      compactIcon: <FontAwesomeIcon icon={faScrewdriverWrench} />,
      items: [
        {
          name: t("internal_menu.posts"),
          path: "/manage/posts/new",
          icon: <FontAwesomeIcon icon={faNewspaper} />,
        },
        {
          name: t("internal_menu.file_upload"),
          path: "/manage/file-upload",
          icon: <FontAwesomeIcon icon={faFileUpload} />,
        },
      ],
    },
    helper: {
      name: t("internal_menu.name"),
      items: [
        {
          name: t("internal_menu.submission_queue"),
          path: "/manage/submission-queue",
          icon: <FontAwesomeIcon icon={faMailBulk} />,
        },
        {
          name: t("internal_menu.manage_challenges"),
          path: "/manage/challenges",
          icon: <FontAwesomeIcon icon={faEdit} />,
        },
        {
          name: t("internal_menu.actions"),
          path: "/manage/actions",
          icon: <FontAwesomeIcon icon={faCogs} />,
        },
        {
          name: t("internal_menu.manage_tags"),
          path: "/manage/tags",
          icon: <FontAwesomeIcon icon={faTags} />,
        },
        {
          name: t("internal_menu.manage_search_abbreviations"),
          path: "/manage/search-abbreviations",
          icon: <FontAwesomeIcon icon={faSpellCheck} />,
        },
        {
          name: t("internal_menu.test"),
          path: "/test",
          icon: <FontAwesomeIcon icon={faQuestion} />,
        },
      ],
    },
    verifier: {
      name: t("internal_menu.name"),
      items: [
        { name: t("internal_menu.logs"), path: "/manage/logs", icon: <FontAwesomeIcon icon={faInbox} /> },
        {
          name: t("internal_menu.manage_accounts"),
          path: "/manage/accounts",
          icon: <FontAwesomeIcon icon={faUserEdit} />,
        },
        {
          name: t("internal_menu.manage_badges"),
          path: "/manage/badges",
          icon: <FontAwesomeIcon icon={faRibbon} />,
        },
      ],
    },
    admin: {
      icon: <FontAwesomeIcon icon={faHammer} />,
      name: "Admin",
      items: [
        {
          name: "Server Settings",
          path: "/manage/server-settings",
          icon: <FontAwesomeIcon icon={faServer} />,
        },
        {
          name: "Traffic Analytics",
          path: "/manage/traffic",
          icon: <FontAwesomeIcon icon={faDatabase} />,
        },
      ],
    },
    search: {
      name: t("search"),
      action: () => {
        searchOpenRef.current(true);
      },
      icon: <FontAwesomeIcon icon={faSearch} />,
      key: "s",
    },
    other: {
      name: t("other_menu.name"),
      compactIcon: <FontAwesomeIcon icon={faEllipsis} />,
      items: [
        {
          name: t("other_menu.rules"),
          path: "/rules",
          icon: <FontAwesomeIcon icon={faBalanceScale} />,
        },
        {
          name: t("other_menu.faq"),
          path: "/faq",
          icon: <FontAwesomeIcon icon={faCircleQuestion} />,
        },
        { divider: true },
        {
          name: t("other_menu.suggestion_box"),
          path: "/suggestions",
          icon: <FontAwesomeIcon icon={faCheckToSlot} />,
        },
        {
          name: t("other_menu.monthly_recap"),
          path: "/monthly-recap",
          icon: <FontAwesomeIcon icon={faSquarePollHorizontal} />,
        },
        {
          name: t("other_menu.stats"),
          path: "/stats",
          icon: <FontAwesomeIcon icon={faTable} />,
        },
        {
          name: t("other_menu.news"),
          path: "/news",
          icon: <FontAwesomeIcon icon={faNewspaper} />,
        },
        {
          name: t("other_menu.changelog"),
          path: "/changelog",
          icon: <FontAwesomeIcon icon={faNoteSticky} />,
        },
        {
          name: t("other_menu.map_viewer"),
          path: "/map-viewer",
          icon: <FontAwesomeIcon icon={faMap} />,
        },
        { divider: true },
        {
          name: t("other_menu.report"),
          path: "/report",
          icon: <FontAwesomeIcon icon={faBug} />,
        },
      ],
    },
  };

  menus.campaigns.items.push(...getFeaturedCampaignsNavEntries());

  if (auth.hasPlayerClaimed === true) {
    menus.user.items = menus.user.items.filter((item) => item.path !== "/claim-player");
  } else {
    menus.user.items = menus.user.items.filter((item) => item.path !== "/my-player-page");
    menus.user.items = menus.user.items.filter((item) => item.path !== "/my-top-goldens");
  }

  const leftMenu = [menus.lists, menus.discovery, menus.online, menus.campaigns, menus.other];
  const rightMenu = [];
  if (auth.hasNewsWriterPriv) {
    const newsWriterMenu = menus.newsWriter;
    if (auth.hasHelperPriv) {
      newsWriterMenu.items.push({ divider: true });
      menus.helper.items.forEach((item) => newsWriterMenu.items.push(item));
    }
    if (auth.hasVerifierPriv) {
      newsWriterMenu.items.push({ divider: true });
      menus.verifier.items.forEach((item) => newsWriterMenu.items.push(item));
    }
    if (auth.hasAdminPriv) {
      newsWriterMenu.items.push({ divider: true });
      menus.admin.items.forEach((item) => newsWriterMenu.items.push(item));
    }
    leftMenu.push(newsWriterMenu);
  }
  rightMenu.push(menus.submit);
  rightMenu.push(menus.search);
  const userMenu = auth.isLoggedIn ? menus.user : menus.notUser;

  const [mobileOpen, setMobileOpen] = useState(false);
  const [isClosing, setIsClosing] = useState(false);
  //Set by DesktopNav when its contents don't fit on one line, even in the icon-only layout. In that case the mobile layout is used, even on md+ screens
  const [desktopNavOverflows, setDesktopNavOverflows] = useState(false);
  const mobileDisplay = { xs: "block", md: desktopNavOverflows ? "block" : "none" };
  const handleDrawerClose = () => {
    setIsClosing(true);
    setMobileOpen(false);
  };

  const handleDrawerTransitionEnd = () => {
    setIsClosing(false);
  };

  const handleDrawerToggle = () => {
    if (!isClosing) {
      setMobileOpen(!mobileOpen);
    }
  };

  let background = "rgba(0,0,0,0)";
  const bgSettings = settings.visual.background;
  if (bgSettings.darkCustom !== "") {
    background = 'black url("' + bgSettings.darkCustom + '") 0 0 / cover no-repeat';
  } else if (bgSettings.dark !== "") {
    background = 'black url("/img/' + bgSettings.dark + '") 0 0 / cover no-repeat';
  }

  return (
    <>
      <div
        style={{
          position: "fixed",
          zIndex: -1,

          width: "100vw",
          height: "100vh",
          scrollbarGutter: "stable",

          background: background,
          filter: "blur(" + bgSettings.blur + "px) brightness(0.35)",
          transform: "scale(1.03)",
        }}
      ></div>
      <Box
        display="flex"
        flexDirection="column"
        sx={{
          minHeight: "100vh",
        }}
      >
        <AppBar
          position="fixed"
          sx={{
            display: mobileDisplay,
          }}
        >
          <Toolbar sx={{ bgcolor: "#181818" }}>
            <IconButton
              color="inherit"
              aria-label="open drawer"
              edge="start"
              onClick={handleDrawerToggle}
              sx={{ mr: 2 }}
            >
              <FontAwesomeIcon icon={faBars} />
            </IconButton>
            <Typography variant="h6" noWrap component="div">
              <Link to="/" style={{ color: "inherit", textDecoration: "none" }}>
                <Stack direction="row" gap={0.5} alignItems="center">
                  <MemoWebsiteIcon />
                  <span>goldberries.net</span>
                </Stack>
              </Link>
            </Typography>
          </Toolbar>
        </AppBar>
        <Box
          component="nav"
          sx={{ display: mobileDisplay }}
          aria-label="mailbox folders"
        >
          <Drawer
            variant="temporary"
            open={mobileOpen}
            onTransitionEnd={handleDrawerTransitionEnd}
            onClose={handleDrawerClose}
            ModalProps={{
              keepMounted: true, // Better open performance on mobile.
            }}
            sx={{
              display: mobileDisplay,
              "& .MuiDrawer-paper": {
                boxSizing: "border-box",
                width: drawerWidth,
                bgcolor: theme.palette.background.mobileDrawer,
                backgroundImage: "none",
              },
            }}
          >
            <MobileDrawer
              leftMenu={leftMenu}
              rightMenu={rightMenu}
              userMenu={userMenu}
              closeDrawer={handleDrawerClose}
            />
          </Drawer>
        </Box>
        <DesktopNav
          leftMenu={leftMenu}
          rightMenu={rightMenu}
          userMenu={userMenu}
          settingsOpenRef={settingsOpenRef}
          hidden={desktopNavOverflows}
          onOverflowChange={setDesktopNavOverflows}
        />
        <ProfileSettingsAlert />
        <Box
          component="main"
          sx={{
            mt: {
              xs: 8,
              md: desktopNavOverflows ? 8 : "65px",
            },
            mb: 3,
            flexGrow: 1,
          }}
        >
          <ErrorBoundary>
            <Outlet />
          </ErrorBoundary>
        </Box>
      </Box>
      <ModalContainer searchOpenRef={searchOpenRef} settingsOpenRef={settingsOpenRef} />
    </>
  );
}

function ModalContainer({ searchOpenRef, settingsOpenRef }) {
  const location = useLocation();
  const [searchOpen, setSearchOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  useEffect(() => {
    setSearchOpen(false);
  }, [location.pathname]);

  searchOpenRef.current = setSearchOpen;
  settingsOpenRef.current = setSettingsOpen;

  return (
    <>
      <SearchModal open={searchOpen} onClose={() => setSearchOpen(false)} />
      <SettingsModal open={settingsOpen} onClose={() => setSettingsOpen(false)} />
    </>
  );
}

function MobileDrawer({ leftMenu, rightMenu, userMenu, closeDrawer }) {
  const { t } = useTranslation(undefined, { keyPrefix: "navigation" });
  const auth = useAuth();
  const { settings } = useAppSettings();
  const nameStyle = getPlayerNameColorStyle(auth.user?.player, settings);

  return (
    <div>
      <Toolbar>
        <Typography variant="h5" noWrap letterSpacing={0.6} component="div">
          <Link to="/" style={{ color: "inherit", textDecoration: "none" }}>
            <Stack direction="row" gap={0.5} alignItems="center">
              <MemoWebsiteIcon hideTooltip />
              <span>goldberries.net</span>
            </Stack>
          </Link>
        </Typography>
      </Toolbar>
      <Divider />

      {leftMenu.map((entry, index) => {
        if (entry.items) {
          return (
            <MobileSubMenu
              key={index}
              name={entry.name}
              icon={entry.icon}
              items={entry.items}
              closeDrawer={closeDrawer}
            />
          );
        } else {
          return <MobileMenuItem key={index} item={entry} closeDrawer={closeDrawer} />;
        }
      })}
      {rightMenu.map((entry, index) => {
        if (entry.items) {
          return (
            <MobileSubMenu
              key={index}
              name={entry.name}
              icon={entry.icon}
              items={entry.items}
              closeDrawer={closeDrawer}
            />
          );
        } else {
          return <MobileMenuItem key={index} item={entry} closeDrawer={closeDrawer} />;
        }
      })}
      {userMenu.items === undefined ? (
        <MobileMenuItem item={userMenu} closeDrawer={closeDrawer} />
      ) : (
        <MobileSubMenu
          name={userMenu.name}
          icon={userMenu.icon}
          items={userMenu.items}
          nameStyle={nameStyle}
          closeDrawer={closeDrawer}
        />
      )}
      <MobileMenuItem
        item={{ name: t("settings"), path: "/settings", icon: <FontAwesomeIcon icon={faCogs} /> }}
        closeDrawer={closeDrawer}
      />
    </div>
  );
}

function MobileSubMenu({ name, icon, items, nameStyle = {}, closeDrawer }) {
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();

  const isItemSelected = items.some((item) => {
    return pathMatchesItem(pathname, item.path);
  });

  return (
    <>
      <Divider />
      <ListItemButton selected={isItemSelected} onClick={() => setOpen(!open)} sx={{ py: "2px" }}>
        <ListItemIcon>{icon}</ListItemIcon>
        <ListItemText primary={<span style={nameStyle}>{name}</span>} />
        <ListItemIcon sx={{ minWidth: 0 }}>
          <FontAwesomeIcon icon={open ? faChevronDown : faChevronLeft} />
        </ListItemIcon>
      </ListItemButton>
      <Collapse in={open} timeout="auto" unmountOnExit>
        <List component="div" disablePadding>
          {items.map((item, index) => (
            <MobileMenuItem key={index} item={item} indent={1} closeDrawer={closeDrawer} />
          ))}
        </List>
      </Collapse>
    </>
  );
}

function MobileMenuItem({ item, indent = 0, closeDrawer }) {
  const theme = useTheme();
  const { pathname } = useLocation();
  const selected = item.action ? false : pathMatchesItem(pathname, item.path);

  const onClick = () => {
    if (item.action !== undefined) {
      item.action();
    }
    closeDrawer();
  };

  if (item.divider) {
    return <Divider sx={{ ml: 2 }} />;
  } else if (item.isText) {
    return (
      <ListItemText
        primary={item.name}
        sx={{ py: "2px", pl: 2 + indent * 2, color: theme.palette.text.secondary }}
      />
    );
  }

  return (
    <ListItem disablePadding>
      {item.action !== undefined && (
        <ListItemButton onClick={onClick} sx={{ py: "2px", pl: 1.5 + indent * 2 }}>
          <ListItemIcon sx={{ justifyContent: "space-around", mr: 0 }}>{item.icon}</ListItemIcon>
          <ListItemText primary={item.name} />
        </ListItemButton>
      )}
      {item.action === undefined && (
        <ListItemButton
          selected={selected}
          component={Link}
          to={item.path}
          sx={{ py: "2px", pl: 1.5 + indent * 2 }}
          onClick={onClick}
        >
          <ListItemIcon sx={{ justifyContent: "space-around", mr: 0 }}>{item.icon}</ListItemIcon>
          <ListItemText primary={item.name} />
        </ListItemButton>
      )}
    </ListItem>
  );
}

function DesktopNav({ leftMenu, rightMenu, userMenu, settingsOpenRef, hidden, onOverflowChange }) {
  const { t } = useTranslation(undefined, { keyPrefix: "navigation" });
  const auth = useAuth();
  const navigate = useNavigate();
  const { settings } = useAppSettings();
  const [compact, setCompact] = useState(false);
  const nameStyle = getPlayerNameColorStyle(auth.user?.player, settings);

  const shift = true;
  const hotkeys = [
    {
      key: "q",
      shift,
      onKey: () => {
        if (!auth.hasHelperPriv) return;
        navigate("/manage/submission-queue");
      },
    },
    {
      key: "w",
      shift,
      onKey: () => {
        if (!auth.hasVerifierPriv) return;
        navigate("/manage/accounts/player-claims");
      },
    },
    { key: "e", shift, onKey: () => navigate("/suggestions") },
    { key: "r", shift, onKey: () => navigate("/submit") },
    { key: "a", shift, onKey: () => navigate("/top-golden-list") },
    { key: "d", shift, onKey: () => navigate("/") },
    {
      key: "f",
      shift,
      onKey: () => {
        if (!auth.hasPlayerClaimed) return;
        navigate("/player/" + auth.user.player.id);
      },
    },
    {
      key: "g",
      shift,
      onKey: () => {
        if (!auth.hasPlayerClaimed) return;
        navigate("/player/" + auth.user.player.id + "/top-golden-list");
      },
    },
  ];
  useKeyboardShortcut(hotkeys[0]);
  useKeyboardShortcut(hotkeys[1]);
  useKeyboardShortcut(hotkeys[2]);
  useKeyboardShortcut(hotkeys[3]);
  useKeyboardShortcut(hotkeys[4]);
  useKeyboardShortcut(hotkeys[5]);
  useKeyboardShortcut(hotkeys[6]);
  useKeyboardShortcut(hotkeys[7]);

  //Detect which layout the nav contents still fit into: full, icon-only (compact) or none at all. The nav stays rendered
  //(but invisible) while overflowing, so that it can keep measuring and switch back once there is enough space again.
  const rowRef = useRef(null);
  const leftRef = useRef(null);
  const rightRef = useRef(null);
  const checkFit = useCallback(() => {
    const row = rowRef.current;
    //Nav is display: none on small screens, nothing to measure there
    if (row === null || row.offsetParent === null) return;
    //The layouts differ only in CSS tied to this attribute, so both can be measured here without a re-render or any
    //visible flicker. Only this function writes the attribute, so that React can't undo it.
    const fits = (isCompact) => {
      row.toggleAttribute("data-compact", isCompact);
      return row.scrollWidth <= row.clientWidth;
    };
    const fullFits = fits(false);
    const compactFits = fullFits || fits(true);
    setCompact(!fullFits);
    onOverflowChange(!compactFits);
  }, [onOverflowChange]);

  useLayoutEffect(() => {
    const observer = new ResizeObserver(checkFit);
    [rowRef, leftRef, rightRef].forEach((ref) => observer.observe(ref.current));
    return () => observer.disconnect();
  }, [checkFit]);
  //Hidden labels don't affect the observed sizes, so changes to them (e.g. a different language) are caught here instead
  useLayoutEffect(checkFit);

  return (
    <Box
      sx={{
        bgcolor: "#181818",
        display: {
          xs: "none",
          md: "block",
        },
        width: "100vw",
        px: 3,
        scrollbarGutter: "stable",
        color: "unset",

        position: "fixed",
        top: "0",
        zIndex: "1000", //Above everything but dropdown popups, which are 1300
        minHeight: "48px",
        height: "48px",
        visibility: hidden ? "hidden" : "visible",
      }}
    >
      {/* Both sides share the space equally to keep the logo centered, but can grow past that if their content needs it */}
      <Stack
        ref={rowRef}
        direction="row"
        gap={1}
        alignItems="center"
        sx={{
          height: "100%",
          overflow: "hidden",
          "&:not([data-compact]) .nav-entry-compact-icon .MuiButton-startIcon": { display: "none" },
          "&[data-compact] .nav-entry": { minWidth: 0, px: 1 },
          "&[data-compact] .nav-entry .MuiButton-startIcon": { mx: 0 },
          "&[data-compact] .nav-entry-label": { display: "none" },
        }}
      >
        <Box sx={{ flex: "1 1 0", minWidth: "max-content" }}>
          <Stack ref={leftRef} direction="row" spacing={1} alignItems="center" sx={{ width: "max-content" }}>
            {leftMenu.map((entry, index) => {
              if (entry.items) {
                return (
                  <DesktopSubMenu
                    key={index}
                    name={entry.name}
                    icon={entry.icon}
                    compactIcon={entry.compactIcon}
                    items={entry.items}
                  />
                );
              } else {
                return <DesktopItem key={index} item={entry} compact={compact} />;
              }
            })}
          </Stack>
        </Box>
        <Box sx={{ flex: "0 0 auto", px: 2 }}>
          <Typography
            variant="h6"
            noWrap
            letterSpacing={0.6}
            component="div"
            sx={{ display: "flex", justifyContent: "space-around" }}
          >
            <Link to="/" style={{ color: "inherit", textDecoration: "none" }}>
              <Stack direction="row" gap={0.5} alignItems="center">
                <MemoWebsiteIcon countLoad />
                <span>goldberries.net</span>
              </Stack>
            </Link>
          </Typography>
        </Box>
        <Box sx={{ flex: "1 1 0", minWidth: "max-content", display: "flex", justifyContent: "flex-end" }}>
          <Stack ref={rightRef} direction="row" spacing={1} alignItems="center" sx={{ width: "max-content" }}>
            <DevAccountOverrideIndicator />
            <GlobalNoticesIcon />
            {auth.hasHelperPriv && <VerifierStatsNavDesktop />}
            {rightMenu.map((entry, index) => {
              if (entry.items) {
                return (
                  <DesktopSubMenu
                    key={index}
                    name={entry.name}
                    icon={entry.icon}
                    compactIcon={entry.compactIcon}
                    items={entry.items}
                  />
                );
              } else {
                return <DesktopItem key={index} item={entry} compact={compact} />;
              }
            })}
            {userMenu.items === undefined ? (
              <DesktopItem item={userMenu} compact={compact} />
            ) : (
              <DesktopSubMenu
                name={userMenu.name}
                icon={userMenu.icon}
                items={userMenu.items}
                nameStyle={nameStyle}
              />
            )}
            <Tooltip title={t("settings")}>
              <IconButton
                sx={{ color: "#fff", p: 0, "&&": { mr: 1 } }}
                onClick={() => settingsOpenRef.current(true)}
              >
                <FontAwesomeIcon icon={faCogs} style={{ fontSize: "75%" }} />
              </IconButton>
            </Tooltip>
          </Stack>
        </Box>
      </Stack>
    </Box>
  );
}

function DesktopItem({ item, compact }) {
  const navigate = useNavigate();
  const handleShortcut = () => {
    if (item.key === undefined || item.key === null) return;
    if (item.action !== undefined) {
      item.action();
    } else {
      navigate(item.path);
    }
  };
  useKeyboardShortcut({ key: item.key || "Enter", shift: true, onKey: handleShortcut });

  const targetProps = item.action !== undefined ? { onClick: item.action } : { component: Link, to: item.path };
  return (
    <Tooltip title={compact ? item.name : ""}>
      <Button
        variant="text"
        color="inherit"
        startIcon={item.icon ?? item.compactIcon}
        className={getNavEntryClassName(item.icon)}
        aria-label={item.name}
        sx={{
          textTransform: "none",
          px: 1,
          "&:hover": {
            backgroundColor: "#555",
          },
        }}
        {...targetProps}
      >
        <span className="nav-entry-label">{item.name}</span>
      </Button>
    </Tooltip>
  );
}

function DesktopSubMenu({ name, icon, compactIcon, items, nameStyle = {} }) {
  return (
    <PopupState variant="popover" popupId="demoMenu">
      {(popupState) => (
        <>
          <Button
            variant="text"
            color="inherit"
            {...bindHover(popupState)}
            onClick={popupState.open}
            startIcon={icon ?? compactIcon}
            className={getNavEntryClassName(icon)}
            aria-label={name}
            // endIcon={<FontAwesomeIcon size="2xs" icon={faChevronDown} />}
            sx={{
              textTransform: "none",
              px: 2,
              "&:hover": {
                backgroundColor: "#555",
              },
              "&[aria-controls]": {
                backgroundColor: "#555",
              },
            }}
          >
            <span className="nav-entry-label" style={nameStyle}>
              {name}
            </span>
          </Button>
          <HoverMenu
            {...bindMenu(popupState)}
            disableScrollLock
            transitionDuration={0}
            //HoverMenu lets clicks pass through its backdrop. A menu opened by click has no hover to end, so it has to catch the click-away
            style={popupState.isOpen && !popupState.hovered ? { pointerEvents: "auto" } : undefined}
          >
            {items.map((item, index) => (
              <DesktopSubMenuItem key={index} item={item} closeMenu={popupState.close} />
            ))}
          </HoverMenu>
        </>
      )}
    </PopupState>
  );
}

function DesktopSubMenuItem({ item, closeMenu }) {
  const theme = useTheme();

  if (item.divider === true) {
    return <Divider />;
  } else if (item.isText === true) {
    return (
      <ListItem disablePadding>
        <ListItemText primary={item.name} sx={{ pl: 2, color: theme.palette.text.secondary }} />
      </ListItem>
    );
  }

  if (item.action !== undefined) {
    return (
      <MenuItem
        onClick={() => {
          item.action();
          closeMenu();
        }}
        sx={{ pl: 1.5 }}
      >
        <ListItemIcon sx={{ justifyContent: "space-around", mr: 1 }}>{item.icon}</ListItemIcon>
        <ListItemText primary={item.name} />
      </MenuItem>
    );
  }

  return (
    <MenuItem onClick={closeMenu} component={Link} to={item.path} sx={{ pl: 1.5 }}>
      <ListItemIcon sx={{ justifyContent: "space-around", mr: 1 }}>{item.icon}</ListItemIcon>
      <ListItemText primary={item.name} />
    </MenuItem>
  );
}

function VerifierStatsNavDesktop() {
  const { t } = useTranslation(undefined, { keyPrefix: "navigation" });
  const query = useGetStatsVerifierTools();
  const data = getQueryData(query) ?? {
    submissions_in_queue: null,
    open_player_claims: null,
    pending_suggestions: null,
    undecided_suggestions: null,
  };

  const auth = useAuth();
  const isVerifier = auth.hasVerifierPriv; //If not, then it's a helper

  return (
    <Stack direction="row" spacing={2} alignItems="center">
      <Tooltip title={t("widgets.submission_queue")}>
        <Link to="/manage/submission-queue" style={{ color: "inherit", textDecoration: "none" }}>
          <FontAwesomeIcon icon={faMailBulk} style={{ marginRight: "5px" }} />
          {query.isError ? "X" : (data.submissions_in_queue ?? "...")}
        </Link>
      </Tooltip>
      {isVerifier && (
        <Tooltip title={t("widgets.player_claims")}>
          <Link to="/manage/accounts/player-claims" style={{ color: "inherit", textDecoration: "none" }}>
            <FontAwesomeIcon icon={faUserNinja} style={{ marginRight: "5px" }} />
            {query.isError ? "X" : (data.open_player_claims ?? "...")}
          </Link>
        </Tooltip>
      )}
      <Tooltip title={t("widgets.pending_suggestions")}>
        <Link to="/suggestions" style={{ color: "inherit", textDecoration: "none" }}>
          <FontAwesomeIcon icon={faChartBar} style={{ marginRight: "5px" }} />
          {query.isError
            ? "X"
            : (data.pending_suggestions ?? "...") + " | " + (data.undecided_suggestions ?? "...")}
        </Link>
      </Tooltip>
    </Stack>
  );
}

function pathMatchesItem(pathname, itemPath) {
  return (itemPath === "/" && pathname === "/") || (itemPath !== "/" && pathname.startsWith(itemPath));
}

//Entries without a regular icon get their compactIcon instead, which DesktopNav hides outside of the icon-only layout
function getNavEntryClassName(icon) {
  return icon ? "nav-entry" : "nav-entry nav-entry-compact-icon";
}

function SearchModal({ open, onClose }) {
  return (
    <Dialog
      open={open}
      onClose={onClose}
      disableScrollLock
      maxWidth="md"
      fullWidth
      sx={{ background: "transparent" }}
      PaperProps={{
        sx: { borderRadius: "10px", border: "1px solid #cccccc99" },
      }}
      disableRestoreFocus
    >
      <ErrorBoundary>
        <PageSearch isDirectSearch />
      </ErrorBoundary>
    </Dialog>
  );
}

function SettingsModal({ open, onClose }) {
  return (
    <Dialog
      open={open}
      onClose={onClose}
      disableScrollLock
      maxWidth="md"
      fullWidth
      sx={{ background: "transparent" }}
      PaperProps={{
        sx: {
          borderRadius: "10px",
          border: "1px solid #cccccc99",
          alignSelf: "flex-start",
          marginTop: "60px",
        },
      }}
      disableRestoreFocus
    >
      <ErrorBoundary>
        <PageAppSettings isModal />
      </ErrorBoundary>
    </Dialog>
  );
}
